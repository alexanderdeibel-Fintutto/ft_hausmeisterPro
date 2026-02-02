import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Toggle } from '@/components/ui/toggle';
import { Bell, Moon, Clock } from 'lucide-react';
import { toast } from 'sonner';

const NOTIFICATION_TYPES = [
  { id: 'message', label: 'Neue Nachrichten', icon: Bell },
  { id: 'status_change', label: 'Statusänderungen', icon: Bell },
  { id: 'task_update', label: 'Task-Updates', icon: Bell },
  { id: 'task_assignment', label: 'Task-Zuweisung', icon: Bell },
  { id: 'mention', label: 'Erwähnungen', icon: Bell },
  { id: 'deadline_reminder', label: 'Deadline-Erinnerungen', icon: Clock }
];

export default function NotificationPreferences() {
  const [user, setUser] = useState(null);
  const [preferences, setPreferences] = useState({});
  const [dnd, setDnd] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dndMode, setDndMode] = useState('off');
  const [dndUntil, setDndUntil] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      // Preferences laden
      const prefs = await base44.entities.NotificationPreference.filter({
        user_email: currentUser.email
      });
      
      const prefsMap = {};
      NOTIFICATION_TYPES.forEach(type => {
        const pref = prefs.find(p => p.notification_type === type.id);
        prefsMap[type.id] = pref || {
          user_email: currentUser.email,
          notification_type: type.id,
          push_enabled: true,
          email_enabled: true,
          in_app_enabled: true,
          quiet_hours_enabled: false
        };
      });
      setPreferences(prefsMap);

      // DND laden
      const dndList = await base44.entities.DoNotDisturb.filter({
        user_email: currentUser.email
      });
      if (dndList.length > 0) {
        setDnd(dndList[0]);
        setDndMode(dndList[0].mode);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error loading preferences:', error);
      toast.error('Fehler beim Laden der Einstellungen');
      setLoading(false);
    }
  }

  async function updatePreference(notificationType, channel, value) {
    const pref = preferences[notificationType];
    const updated = {
      ...pref,
      [channel]: value
    };

    try {
      if (pref.id) {
        await base44.entities.NotificationPreference.update(pref.id, updated);
      } else {
        await base44.entities.NotificationPreference.create(updated);
      }
      setPreferences({
        ...preferences,
        [notificationType]: updated
      });
      toast.success('Einstellung gespeichert');
    } catch (error) {
      console.error('Error updating preference:', error);
      toast.error('Fehler beim Speichern');
    }
  }

  async function updateQuietHours(notificationType, field, value) {
    const pref = preferences[notificationType];
    const updated = {
      ...pref,
      [field]: value
    };

    try {
      if (pref.id) {
        await base44.entities.NotificationPreference.update(pref.id, updated);
      } else {
        await base44.entities.NotificationPreference.create(updated);
      }
      setPreferences({
        ...preferences,
        [notificationType]: updated
      });
    } catch (error) {
      console.error('Error updating quiet hours:', error);
      toast.error('Fehler beim Speichern');
    }
  }

  async function toggleDoNotDisturb() {
    try {
      if (dnd?.id) {
        const updated = {
          ...dnd,
          enabled: !dnd.enabled,
          mode: dndMode,
          enabled_from: new Date().toISOString(),
          enabled_until: dndUntil ? new Date(dndUntil).toISOString() : null
        };
        await base44.entities.DoNotDisturb.update(dnd.id, updated);
        setDnd(updated);
      } else {
        const newDnd = {
          user_email: user.email,
          enabled: true,
          mode: dndMode,
          enabled_from: new Date().toISOString(),
          enabled_until: dndUntil ? new Date(dndUntil).toISOString() : null
        };
        const created = await base44.entities.DoNotDisturb.create(newDnd);
        setDnd(created);
      }
      toast.success(dnd?.enabled ? 'Fokus-Modus deaktiviert' : 'Fokus-Modus aktiviert');
    } catch (error) {
      console.error('Error toggling DND:', error);
      toast.error('Fehler beim Ändern des DND-Status');
    }
  }

  if (loading) {
    return <div className="p-8 text-center">Laden...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">Benachrichtigungseinstellungen</h1>

      {/* Do Not Disturb */}
      <Card className="border-2 border-amber-200 bg-amber-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Moon className="w-5 h-5" />
            Fokus-Modus (Nicht stören)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Status: {dnd?.enabled ? '✓ Aktiviert' : 'Deaktiviert'}</p>
              <p className="text-sm text-gray-600">
                {dnd?.enabled ? `Fokus-Modus: ${dnd.mode}` : 'Keine Störung blockieren'}
              </p>
            </div>
            <Button
              onClick={toggleDoNotDisturb}
              variant={dnd?.enabled ? 'destructive' : 'default'}
            >
              {dnd?.enabled ? 'Deaktivieren' : 'Aktivieren'}
            </Button>
          </div>

          {dnd?.enabled && (
            <div className="space-y-3 border-t pt-4">
              <div>
                <label className="block text-sm font-medium mb-2">Modus</label>
                <select
                  value={dndMode}
                  onChange={(e) => setDndMode(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="all">Alle Benachrichtigungen blockieren</option>
                  <option value="priority_only">Nur wichtige Benachrichtigungen</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Aktiv bis (optional)</label>
                <input
                  type="datetime-local"
                  value={dndUntil}
                  onChange={(e) => setDndUntil(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Benachrichtigungstypen */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold">Benachrichtigungen nach Typ</h2>
        {NOTIFICATION_TYPES.map(type => {
          const pref = preferences[type.id];
          if (!pref) return null;

          return (
            <Card key={type.id}>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <type.icon className="w-5 h-5" />
                  {type.label}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">Push</span>
                    <Toggle
                      pressed={pref.push_enabled}
                      onPressedChange={(value) =>
                        updatePreference(type.id, 'push_enabled', value)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">E-Mail</span>
                    <Toggle
                      pressed={pref.email_enabled}
                      onPressedChange={(value) =>
                        updatePreference(type.id, 'email_enabled', value)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">In-App</span>
                    <Toggle
                      pressed={pref.in_app_enabled}
                      onPressedChange={(value) =>
                        updatePreference(type.id, 'in_app_enabled', value)
                      }
                    />
                  </div>
                </div>

                {/* Ruhezeiten */}
                <div className="border-t pt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <input
                      type="checkbox"
                      id={`quiet-${type.id}`}
                      checked={pref.quiet_hours_enabled || false}
                      onChange={(e) =>
                        updateQuietHours(type.id, 'quiet_hours_enabled', e.target.checked)
                      }
                      className="w-4 h-4"
                    />
                    <label htmlFor={`quiet-${type.id}`} className="text-sm font-medium">
                      Ruhezeiten aktivieren
                    </label>
                  </div>

                  {pref.quiet_hours_enabled && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">Von</label>
                        <input
                          type="time"
                          value={pref.quiet_hours_start || '22:00'}
                          onChange={(e) =>
                            updateQuietHours(type.id, 'quiet_hours_start', e.target.value)
                          }
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Bis</label>
                        <input
                          type="time"
                          value={pref.quiet_hours_end || '08:00'}
                          onChange={(e) =>
                            updateQuietHours(type.id, 'quiet_hours_end', e.target.value)
                          }
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}