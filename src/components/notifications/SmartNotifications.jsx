import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, BellOff, Settings, Filter } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function SmartNotifications() {
  const [preferences, setPreferences] = useState(() => {
    const saved = localStorage.getItem('notificationPreferences');
    return saved ? JSON.parse(saved) : {
      urgentOnly: false,
      quietHours: { enabled: false, start: '22:00', end: '07:00' },
      channels: {
        task_assigned: true,
        task_completed: true,
        deadline_soon: true,
        team_message: true
      }
    };
  });

  useEffect(() => {
    localStorage.setItem('notificationPreferences', JSON.stringify(preferences));
  }, [preferences]);

  const isQuietHours = () => {
    if (!preferences.quietHours.enabled) return false;
    
    const now = new Date();
    const hour = now.getHours();
    const start = parseInt(preferences.quietHours.start.split(':')[0]);
    const end = parseInt(preferences.quietHours.end.split(':')[0]);
    
    if (start < end) {
      return hour >= start && hour < end;
    } else {
      return hour >= start || hour < end;
    }
  };

  const shouldNotify = (type, priority = 'normal') => {
    // Always notify urgent
    if (priority === 'urgent') return true;
    
    // Check quiet hours
    if (isQuietHours()) return false;
    
    // Check urgent only mode
    if (preferences.urgentOnly) return false;
    
    // Check channel preferences
    return preferences.channels[type] !== false;
  };

  const toggleChannel = (channel) => {
    setPreferences({
      ...preferences,
      channels: {
        ...preferences.channels,
        [channel]: !preferences.channels[channel]
      }
    });
  };

  const notificationTypes = [
    { key: 'task_assigned', label: 'Aufgabe zugewiesen', icon: '📋' },
    { key: 'task_completed', label: 'Aufgabe erledigt', icon: '✅' },
    { key: 'deadline_soon', label: 'Frist läuft ab', icon: '⏰' },
    { key: 'team_message', label: 'Team-Nachricht', icon: '💬' }
  ];

  return (
    <Card>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Bell className="w-6 h-6 text-indigo-600" />
            🔔 Smart Notifications
          </h3>
          {isQuietHours() && (
            <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-semibold rounded-full">
              🌙 Ruhezeit aktiv
            </span>
          )}
        </div>

        {/* Urgent Only Mode */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Nur dringende Meldungen
              </p>
              <p className="text-sm text-gray-600">Alle anderen stumm schalten</p>
            </div>
            <button
              onClick={() => setPreferences({ ...preferences, urgentOnly: !preferences.urgentOnly })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                preferences.urgentOnly ? 'bg-red-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  preferences.urgentOnly ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Quiet Hours */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-semibold">🌙 Ruhezeiten</p>
              <p className="text-sm text-gray-600">Keine Benachrichtigungen</p>
            </div>
            <button
              onClick={() => setPreferences({
                ...preferences,
                quietHours: { ...preferences.quietHours, enabled: !preferences.quietHours.enabled }
              })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                preferences.quietHours.enabled ? 'bg-indigo-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  preferences.quietHours.enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          
          {preferences.quietHours.enabled && (
            <div className="flex gap-3 mt-3">
              <div className="flex-1">
                <label className="text-xs text-gray-600 block mb-1">Von</label>
                <input
                  type="time"
                  value={preferences.quietHours.start}
                  onChange={(e) => setPreferences({
                    ...preferences,
                    quietHours: { ...preferences.quietHours, start: e.target.value }
                  })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-gray-600 block mb-1">Bis</label>
                <input
                  type="time"
                  value={preferences.quietHours.end}
                  onChange={(e) => setPreferences({
                    ...preferences,
                    quietHours: { ...preferences.quietHours, end: e.target.value }
                  })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>
          )}
        </div>

        {/* Notification Channels */}
        <div>
          <h4 className="font-semibold mb-3">Benachrichtigungs-Typen</h4>
          <div className="space-y-2">
            {notificationTypes.map(type => (
              <div
                key={type.key}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <span className="flex items-center gap-2">
                  <span className="text-xl">{type.icon}</span>
                  <span className="text-sm font-medium">{type.label}</span>
                </span>
                <button
                  onClick={() => toggleChannel(type.key)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    preferences.channels[type.key] ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      preferences.channels[type.key] ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 p-3 bg-blue-50 rounded-lg text-sm text-blue-900">
          💡 Dringende Benachrichtigungen (🚨) werden immer angezeigt, auch während Ruhezeiten.
        </div>
      </div>
    </Card>
  );
}

// Export helper function
export const smartNotify = (type, message, priority = 'normal') => {
  const prefs = JSON.parse(localStorage.getItem('notificationPreferences') || '{}');
  
  // Check if should notify
  if (priority !== 'urgent' && prefs.urgentOnly) return;
  if (prefs.channels && prefs.channels[type] === false) return;
  
  // Show notification
  toast(message, {
    icon: priority === 'urgent' ? '🚨' : '📬'
  });
};