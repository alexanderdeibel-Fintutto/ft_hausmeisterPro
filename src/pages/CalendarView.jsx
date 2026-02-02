import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Calendar, Settings, AlertCircle, MapPin, Clock } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { de } from 'date-fns/locale';
import { useQuery } from '@tanstack/react-query';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';

export default function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [externalEvents, setExternalEvents] = useState([]);
  const [calendarConnected, setCalendarConnected] = useState(false);

  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      try {
        const user = await base44.auth.me();
        // Hier würde man Tasks von Supabase oder einer Entity laden
        return [];
      } catch {
        return [];
      }
    }
  });

  const { isLoading: eventsLoading } = useQuery({
    queryKey: ['calendarEvents', currentDate],
    queryFn: async () => {
      try {
        const startOfMonthDate = startOfMonth(currentDate);
        const endOfMonthDate = endOfMonth(currentDate);
        
        const response = await base44.functions.invoke('getGoogleCalendarEvents', {
          startDate: startOfMonthDate.toISOString(),
          endDate: endOfMonthDate.toISOString()
        });

        if (response.data?.events) {
          setExternalEvents(response.data.events);
          setCalendarConnected(true);
        }
        return response.data?.events || [];
      } catch (error) {
        console.error('Error loading calendar:', error);
        return [];
      }
    }
  });

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getEventsForDay = (day) => {
    return externalEvents.filter(event => 
      isSameDay(new Date(event.start), day)
    );
  };

  const getTasksForDay = (day) => {
    return tasks.filter(task =>
      task.due_date && isSameDay(new Date(task.due_date), day)
    );
  };

  const allEventsForDay = (day) => {
    const externalEventsForDay = getEventsForDay(day);
    const tasksForDay = getTasksForDay(day);
    return [...tasksForDay, ...externalEventsForDay];
  };

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Kalender">
        <div className="max-w-6xl mx-auto p-4 md:p-6">
          <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Calendar className="w-8 h-8" />
          Kalender
        </h1>
        <button className="p-2 hover:bg-gray-100 rounded-lg">
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {!calendarConnected && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-900">Google Calendar nicht verbunden</p>
            <p className="text-sm text-blue-700 mt-1">Verbinden Sie Ihren Google Calendar in den Einstellungen, um externe Termine anzuzeigen.</p>
          </div>
        </div>
      )}

      {/* Month Navigation */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={previousMonth}
            className="px-4 py-2 hover:bg-gray-100 rounded-lg"
          >
            ← Vorheriger Monat
          </button>
          <h2 className="text-2xl font-bold">
            {format(currentDate, 'MMMM yyyy', { locale: de })}
          </h2>
          <button 
            onClick={nextMonth}
            className="px-4 py-2 hover:bg-gray-100 rounded-lg"
          >
            Nächster Monat →
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {/* Day headers */}
          {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(day => (
            <div key={day} className="text-center font-bold text-gray-600 py-2">
              {day}
            </div>
          ))}

          {/* Days */}
          {daysInMonth.map(day => {
            const allEvents = allEventsForDay(day);
            const isCurrentMonth = day.getMonth() === currentDate.getMonth();
            const isToday = isSameDay(day, new Date());

            return (
              <div
                key={day.toDateString()}
                className={`min-h-24 p-2 rounded-lg border ${
                  isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                } ${isToday ? 'border-blue-400 bg-blue-50' : 'border-gray-200'}`}
              >
                <p className={`text-sm font-semibold mb-1 ${isToday ? 'text-blue-600' : 'text-gray-600'}`}>
                  {format(day, 'd')}
                </p>
                <div className="space-y-1">
                  {allEvents.slice(0, 2).map(event => (
                    <div 
                      key={event.id || event.title}
                      className={`text-xs px-2 py-1 rounded truncate hover:opacity-80 cursor-pointer ${
                        event.due_date ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                      }`}
                      title={event.title || event.description}
                    >
                      {event.title || event.description}
                    </div>
                  ))}
                  {allEvents.length > 2 && (
                    <p className="text-xs text-gray-500">+{allEvents.length - 2} mehr</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming Events */}
      {(externalEvents.length > 0 || tasks.length > 0) && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-bold mb-4">Anstehende Ereignisse</h3>
          <div className="space-y-3">
            {/* Tasks */}
            {tasks.slice(0, 3).map(task => (
              <div key={`task-${task.id}`} className="flex gap-4 p-3 hover:bg-gray-50 rounded-lg border-l-4 border-orange-400">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-orange-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{task.title}</p>
                  {task.due_date && (
                    <p className="text-sm text-gray-600 mt-1">
                      {format(new Date(task.due_date), 'dd.MM.yyyy', { locale: de })}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {/* External Events */}
            {externalEvents.slice(0, 3).map(event => (
              <div key={`event-${event.id}`} className="flex gap-4 p-3 hover:bg-gray-50 rounded-lg border-l-4 border-blue-400">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{event.title}</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {format(new Date(event.start), 'dd.MM.yyyy HH:mm', { locale: de })}
                  </p>
                  {event.location && (
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3" />
                      {event.location}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
        </div>
      </FeatureGate>
    </AuthGuard>
  );
}