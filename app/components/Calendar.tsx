'use client';

import { useState } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Meeting } from '@/lib/types';

interface CalendarProps {
  meetings: Meeting[];
  onDateClick: (date: Date) => void;
  onMeetingClick: (meeting: Meeting) => void;
}

export function Calendar({ meetings, onDateClick, onMeetingClick }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const renderHeader = () => {
    return (
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
          title="Previous Month"
        >
          <ChevronLeft size={20} />
          <span>Previous</span>
        </button>
        <h2 className="text-2xl font-bold text-gray-800">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
          title="Next Month"
        >
          <span>Next</span>
          <ChevronRight size={20} />
        </button>
      </div>
    );
  };

  const renderDays = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div className="grid grid-cols-7 gap-2 mb-2">
        {days.map((day) => (
          <div key={day} className="text-center font-semibold text-gray-600 py-2">
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const currentDay = day;
        const dayMeetings = meetings.filter((meeting) =>
          isSameDay(new Date(meeting.start_time), currentDay)
        );

        days.push(
          <div
            key={day.toString()}
            className={`min-h-[120px] border rounded-lg p-2 cursor-pointer transition ${
              !isSameMonth(day, monthStart)
                ? 'bg-gray-50 text-gray-400'
                : isSameDay(day, new Date())
                ? 'bg-indigo-50 border-indigo-300'
                : 'bg-white hover:bg-gray-50'
            }`}
            onClick={() => onDateClick(currentDay)}
          >
            <div className="font-semibold mb-1 text-sm">{format(day, 'd')}</div>
            <div className="space-y-1">
              {dayMeetings.map((meeting) => (
                <div
                  key={meeting.id}
                  className="text-xs bg-indigo-500 text-white p-1 rounded truncate hover:bg-indigo-600"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMeetingClick(meeting);
                  }}
                  title={meeting.title}
                >
                  {format(new Date(meeting.start_time), 'HH:mm')} {meeting.title}
                </div>
              ))}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div key={day.toString()} className="grid grid-cols-7 gap-2">
          {days}
        </div>
      );
      days = [];
    }
    return <div className="space-y-2">{rows}</div>;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      {renderHeader()}
      {renderDays()}
      {renderCells()}
    </div>
  );
}
