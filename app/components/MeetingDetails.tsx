'use client';

import { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { X, Edit2, Trash2, Send, Calendar, Clock, Mic, MicOff } from 'lucide-react';
import { Meeting, Note } from '@/lib/types';

interface MeetingDetailsProps {
  meeting: Meeting;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function MeetingDetails({ meeting, onClose, onEdit, onDelete }: MeetingDetailsProps) {
  const [user, setUser] = useState<any>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    loadNotes();
    // Check if browser supports speech recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognition);
    
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setNewNote((prev) => prev + finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [meeting.id]);

  const loadNotes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/meetings/${meeting.id}/notes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setNotes(data);
    } catch (error) {
      console.error('Failed to load notes:', error);
    }
  };

  // Group notes by user
  const getGroupedNotes = () => {
    // Group notes by user_id
    const grouped = notes.reduce((acc, note) => {
      if (!acc[note.user_id]) {
        acc[note.user_id] = {
          user_id: note.user_id,
          username: note.username,
          full_name: note.full_name,
          avatar_color: note.avatar_color,
          notes: [],
        };
      }
      acc[note.user_id].notes.push(note);
      return acc;
    }, {} as Record<number, { user_id: number; username: string; full_name: string; avatar_color: string; notes: Note[] }>);

    // Convert to array and sort by most recent note (newest first)
    const groupedArray = Object.values(grouped).map(group => ({
      ...group,
      // Sort notes within each group by created_at DESC (newest first)
      notes: [...group.notes].sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
      // Get the most recent note timestamp for sorting groups
      mostRecentNoteTime: Math.max(...group.notes.map(n => new Date(n.created_at).getTime())),
    }));

    // Sort groups by most recent note (newest first)
    return groupedArray.sort((a, b) => b.mostRecentNoteTime - a.mostRecentNoteTime);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/meetings/${meeting.id}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: newNote }),
      });
      const note = await response.json();
      setNotes([...notes, note]);
      setNewNote('');
    } catch (error) {
      console.error('Failed to add note:', error);
      alert('Failed to add note');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNote = async (noteId: number) => {
    if (!confirm('Delete this note?')) return;

    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/notes/${noteId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotes(notes.filter((n) => n.id !== noteId));
    } catch (error) {
      console.error('Failed to delete note:', error);
      alert('Failed to delete note');
    }
  };

  const startEditNote = (note: Note) => {
    setEditingNoteId(note.id);
    setEditContent(note.content);
  };

  const cancelEditNote = () => {
    setEditingNoteId(null);
    setEditContent('');
  };

  const handleUpdateNote = async (noteId: number) => {
    if (!editContent.trim()) {
      alert('Note content cannot be empty');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/notes/${noteId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: editContent }),
      });
      const updatedNote = await response.json();
      setNotes(notes.map((n) => (n.id === noteId ? updatedNote : n)));
      setEditingNoteId(null);
      setEditContent('');
    } catch (error) {
      console.error('Failed to update note:', error);
      alert('Failed to update note');
    }
  };

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        console.error('Failed to start voice recognition:', error);
      }
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">{meeting.title}</h2>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                  style={{ backgroundColor: meeting.creator_avatar }}
                >
                  {getInitials(meeting.full_name)}
                </div>
                <span>Created by {meeting.full_name}</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition"
              title="Close"
            >
              <X size={24} />
            </button>
          </div>

          <div className="space-y-2 text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-gray-500" />
              <span>{format(new Date(meeting.start_time), 'EEEE, MMMM d, yyyy')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-gray-500" />
              <span>
                {format(new Date(meeting.start_time), 'h:mm a')} -{' '}
                {format(new Date(meeting.end_time), 'h:mm a')}
              </span>
            </div>
            {meeting.description && (
              <div>
                <span className="font-semibold">Description:</span>
                <p className="mt-1 text-gray-600">{meeting.description}</p>
              </div>
            )}
          </div>

          <div className="flex gap-2 mt-4">
            <button
              onClick={onEdit}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
              title="Edit Meeting"
            >
              <Edit2 size={18} />
              <span>Edit</span>
            </button>
            <button
              onClick={onDelete}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2"
              title="Delete Meeting"
            >
              <Trash2 size={18} />
              <span>Delete</span>
            </button>
          </div>
        </div>

        {/* Notes Section */}
        <div className="flex-1 overflow-y-auto p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Meeting Notes</h3>

          <div className="space-y-6 mb-6">
            {notes.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No notes yet. Be the first to add one!</p>
            ) : (
              getGroupedNotes().map((userGroup) => (
                <div 
                  key={userGroup.user_id} 
                  className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* User Header */}
                  <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-200">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md"
                      style={{ backgroundColor: userGroup.avatar_color }}
                    >
                      {getInitials(userGroup.full_name)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-800 text-lg">{userGroup.full_name}</h4>
                      <p className="text-sm text-gray-500">
                        {userGroup.notes.length} {userGroup.notes.length === 1 ? 'note' : 'notes'}
                      </p>
                    </div>
                  </div>

                  {/* User's Notes */}
                  <div className="space-y-3">
                    {userGroup.notes.map((note, index) => (
                      <div 
                        key={note.id} 
                        className="bg-white rounded-lg p-4 border border-gray-200 hover:border-indigo-300 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <span className="inline-block w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                            {format(new Date(note.created_at), 'MMM d, h:mm a')}
                          </span>
                          {user && user.id === note.user_id && !editingNoteId && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => startEditNote(note)}
                                className="text-xs text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-2 py-1 rounded transition"
                                title="Edit Note"
                              >
                                <Edit2 size={12} className="inline mr-1" />
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteNote(note.id)}
                                className="text-xs text-red-600 hover:text-red-800 hover:bg-red-50 px-2 py-1 rounded transition"
                                title="Delete Note"
                              >
                                <Trash2 size={12} className="inline mr-1" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>

                        {editingNoteId === note.id ? (
                          // Edit Mode
                          <div>
                            <textarea
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-gray-900"
                              rows={3}
                              autoFocus
                            />
                            <div className="flex gap-2 mt-3">
                              <button
                                onClick={() => handleUpdateNote(note.id)}
                                className="text-sm text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-lg flex items-center gap-1 transition"
                              >
                                <Send size={14} />
                                <span>Save</span>
                              </button>
                              <button
                                onClick={cancelEditNote}
                                className="text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg flex items-center gap-1 transition"
                              >
                                <X size={14} />
                                <span>Cancel</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          // View Mode
                          <p className="text-gray-700 whitespace-pre-wrap break-words leading-relaxed">
                            {note.content}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add Note Form */}
          <form onSubmit={handleAddNote} className="sticky bottom-0 bg-white pt-4 border-t">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add a note... (or use voice input)"
                  rows={3}
                  className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-gray-900 placeholder:text-gray-400"
                  disabled={loading}
                />
                {isSupported && (
                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    className={`absolute right-2 bottom-2 p-2 rounded-lg transition ${
                      isListening
                        ? 'bg-red-500 text-white animate-pulse'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    title={isListening ? 'Stop recording' : 'Start voice input'}
                    disabled={loading}
                  >
                    {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={loading || !newNote.trim()}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed self-end flex items-center gap-2"
                title="Add Note"
              >
                <Send size={18} />
                <span>{loading ? 'Adding...' : 'Add'}</span>
              </button>
            </div>
            {isListening && (
              <p className="text-sm text-red-600 mt-2 flex items-center gap-2">
                <span className="inline-block w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
                Listening... Speak now
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
