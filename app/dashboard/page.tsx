'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, CalendarDays, TrendingUp, Clock } from 'lucide-react';
import { Meeting } from '@/lib/types';
import { Calendar } from '@/app/components/Calendar';
import { MeetingModal } from '@/app/components/MeetingModal';
import { MeetingDetails } from '@/app/components/MeetingDetails';
import { ProfileDropdown } from '@/app/components/ProfileDropdown';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [modalDate, setModalDate] = useState<Date | null>(null);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token) {
      router.push('/');
      return;
    }

    if (userData) {
      setUser(JSON.parse(userData));
    }

    loadMeetings();
  }, [router]);

  const loadMeetings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/meetings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setMeetings(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to load meetings:', error);
      setMeetings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMeeting = async (data: {
    title: string;
    description: string;
    start_time: string;
    end_time: string;
  }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/meetings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      const meeting = await response.json();
      setMeetings([...meetings, meeting]);
      setModalDate(null);
    } catch (error) {
      console.error('Failed to create meeting:', error);
      alert('Failed to create meeting');
    }
  };

  const handleUpdateMeeting = async (data: {
    title: string;
    description: string;
    start_time: string;
    end_time: string;
  }) => {
    if (!editingMeeting) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/meetings/${editingMeeting.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      const updated = await response.json();
      setMeetings(meetings.map((m) => (m.id === updated.id ? updated : m)));
      setEditingMeeting(null);
      setSelectedMeeting(updated);
    } catch (error) {
      console.error('Failed to update meeting:', error);
      alert('Failed to update meeting');
    }
  };

  const handleDeleteMeeting = async () => {
    if (!selectedMeeting) return;
    if (!confirm('Are you sure you want to delete this meeting?')) return;

    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/meetings/${selectedMeeting.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setMeetings(meetings.filter((m) => m.id !== selectedMeeting.id));
      setSelectedMeeting(null);
      setShowDetails(false);
    } catch (error) {
      console.error('Failed to delete meeting:', error);
      alert('Failed to delete meeting');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Meeting Tracker</h1>
            <p className="text-sm text-gray-600">Organize and track team meetings</p>
          </div>
          <div className="flex items-center gap-4">
            {user && <ProfileDropdown user={user} onLogout={handleLogout} />}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Meeting Stats */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-2">
              <CalendarDays size={32} className="text-indigo-600" />
              <div className="text-3xl font-bold text-indigo-600">{meetings.length}</div>
            </div>
            <div className="text-gray-600">Total Meetings</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp size={32} className="text-green-600" />
              <div className="text-3xl font-bold text-green-600">
                {meetings.filter((m) => new Date(m.start_time) > new Date()).length}
              </div>
            </div>
            <div className="text-gray-600">Upcoming Meetings</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-2">
              <Clock size={32} className="text-purple-600" />
              <div className="text-3xl font-bold text-purple-600">
                {meetings.filter((m) => new Date(m.start_time) < new Date()).length}
              </div>
            </div>
            <div className="text-gray-600">Past Meetings</div>
          </div>
        </div>

        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">Calendar</h2>
          <button
            onClick={() => setModalDate(new Date())}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold flex items-center gap-2"
            title="Create New Meeting"
          >
            <Plus size={20} />
            <span>New Meeting</span>
          </button>
        </div>

        <Calendar
          meetings={meetings}
          onDateClick={(date) => setModalDate(date)}
          onMeetingClick={(meeting) => {
            setSelectedMeeting(meeting);
            setShowDetails(true);
          }}
        />
      </main>

      {/* Modals */}
      {modalDate && (
        <MeetingModal
          isOpen={!!modalDate}
          onClose={() => setModalDate(null)}
          onSubmit={handleCreateMeeting}
          initialDate={modalDate}
        />
      )}

      {editingMeeting && (
        <MeetingModal
          isOpen={!!editingMeeting}
          onClose={() => setEditingMeeting(null)}
          onSubmit={handleUpdateMeeting}
          meeting={editingMeeting}
        />
      )}

      {showDetails && selectedMeeting && (
        <MeetingDetails
          meeting={selectedMeeting}
          onClose={() => {
            setShowDetails(false);
            setSelectedMeeting(null);
          }}
          onEdit={() => {
            setEditingMeeting(selectedMeeting);
            setShowDetails(false);
          }}
          onDelete={handleDeleteMeeting}
        />
      )}
    </div>
  );
}
