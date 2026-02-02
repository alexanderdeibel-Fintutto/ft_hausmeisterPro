import React, { useState, useEffect } from 'react';
import { supabase } from '../components/services/supabase';
import useAuth from '../components/useAuth';
import { useOrg } from '../components/contexts/OrgContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Bell, Save, Check, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function NotificationSettings() {
  const { user } = useAuth();
  const { selectedOrgId } = useOrg();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pushSupported, setPushSupported] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);

  const [preferences, setPreferences] = useState({
    new_task_assignment: true,
    urgent_tasks: true,
    emergency_tasks: true,
    overdue_tasks: true,
    task_status_updates: true,
    team_messages: true,
    daily_summary: false,
    quiet_hours_enabled: false,
    quiet_hours_start: '22:00',
    quiet_hours_end: '07:00'
  });

  useEffect(() => {
    loadPreferences();
    checkPushSupport();
  }, [user?.email]);

  const checkPushSupport = () => {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      setPushSupported(true);
      checkPushEnabled();
    }
  };

  const checkPushEnabled = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      setPushEnabled(!!subscription);
    } catch (error) {
      console.error('Error checking push:', error);
    }
  };

  const loadPreferences = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_email', user.email)
        .eq('org_id', selectedOrgId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setPreferences(data.preferences || preferences);
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
      toast.error('Einstellungen konnten nicht geladen werden');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const { error } = await supabase
        .from('notification_preferences')
        .upsert({
          user_email: user.email,
          org_id: selectedOrgId,
          preferences: preferences,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_email,org_id'
        });

      if (error) throw error;
      toast.success('Benachrichtigungseinstellungen gespeichert!');
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setSaving(false);
    }
  };

  const handleEnablePush = async () => {
    try {
      if (!('serviceWorker' in navigator && 'PushManager' in window)) {
        toast.error('Push-Benachrichtigungen nicht unterstützt');
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      
      // Notification permission
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        toast.error('Berechtigung für Benachrichtigungen abgelehnt');
        return;
      }

      // Subscribe to push
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.REACT_APP_VAPID_PUBLIC_KEY
      });

      // Save subscription to database
      await supabase
        .from('push_subscriptions')
        .upsert({
          user_email: user.email,
          org_id: selectedOrgId,
          subscription: subscription.toJSON(),
          created_at: new Date().toISOString()
        }, {
          onConflict: 'user_email,org_id'
        });

      setPushEnabled(true);
      toast.success('Push-Benachrichtigungen aktiviert!');
    } catch (error) {
      console.error('Error enabling push:', error);
      toast.error('Fehler beim Aktivieren von Push-Benachrichtigungen');
    }
  };

  const handleDisablePush = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      
      if (subscription) {
        await subscription.unsubscribe();
      }

      await supabase
        .from('push_subscriptions')
        .delete()
        .eq('user_email', user.email)
        .eq('org_id', selectedOrgId);

      setPushEnabled(false);
      toast.success('Push-Benachrichtigungen deaktiviert');
    } catch (error) {
      console.error('Error disabling push:', error);
      toast.error('Fehler beim Deaktivieren');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="animate-pulse">Wird geladen...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-20">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Bell className="w-6 h-6" />
            Benachrichtigungseinstellungen
          </h1>
          <p className="text-gray-600 mt-1">Verwalte deine Benachrichtigungspräferenzen</p>
        </div>

        {/* Push Notifications Status */}
        {pushSupported && (
          <Card className="p-4 border-blue-200 bg-blue-50">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-blue-900">Push-Benachrichtigungen</p>
                <p className="text-sm text-blue-700 mt-1">
                  {pushEnabled 
                    ? '✓ Aktiviert - du erhältst sofortige Benachrichtigungen'
                    : 'Nicht aktiviert - aktiviere für sofortige Benachrichtigungen'}
                </p>
              </div>
              <Button
                onClick={pushEnabled ? handleDisablePush : handleEnablePush}
                variant={pushEnabled ? 'outline' : 'default'}
              >
                {pushEnabled ? 'Deaktivieren' : 'Aktivieren'}
              </Button>
            </div>
          </Card>
        )}

        {/* Notification Types */}
        <Card className="p-6 space-y-4">
          <div className="mb-4">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <Badge variant="outline">Aufgaben</Badge>
            </h2>
          </div>

          <div className="space-y-4">
            {/* New Task Assignment */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-gray-900">Neue Aufgabenzuweisung</p>
                <p className="text-sm text-gray-600">Benachrichtigung wenn dir eine Aufgabe zugewiesen wird</p>
              </div>
              <Switch
                checked={preferences.new_task_assignment}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, new_task_assignment: checked })
                }
              />
            </div>

            {/* Urgent Tasks */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-gray-900">Dringende Aufgaben</p>
                <p className="text-sm text-gray-600">Benachrichtigung für dringende (orange) Aufgaben</p>
              </div>
              <Switch
                checked={preferences.urgent_tasks}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, urgent_tasks: checked })
                }
              />
            </div>

            {/* Emergency Tasks */}
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
              <div className="flex-1">
                <p className="font-medium text-gray-900">🚨 Notfall-Aufgaben</p>
                <p className="text-sm text-gray-600">Sofortige Benachrichtigung für Notfall-Aufgaben</p>
              </div>
              <Switch
                checked={preferences.emergency_tasks}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, emergency_tasks: checked })
                }
                disabled={!pushEnabled}
              />
            </div>

            {/* Overdue Tasks */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-gray-900">Überfällige Aufgaben</p>
                <p className="text-sm text-gray-600">Benachrichtigung wenn Aufgaben überfällig sind</p>
              </div>
              <Switch
                checked={preferences.overdue_tasks}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, overdue_tasks: checked })
                }
              />
            </div>

            {/* Task Status Updates */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-gray-900">Status-Updates</p>
                <p className="text-sm text-gray-600">Benachrichtigung wenn sich der Status einer Aufgabe ändert</p>
              </div>
              <Switch
                checked={preferences.task_status_updates}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, task_status_updates: checked })
                }
              />
            </div>
          </div>
        </Card>

        {/* Team & Summary */}
        <Card className="p-6 space-y-4">
          <div className="mb-4">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <Badge variant="outline">Team & Berichte</Badge>
            </h2>
          </div>

          <div className="space-y-4">
            {/* Team Messages */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-gray-900">Team-Nachrichten</p>
                <p className="text-sm text-gray-600">Benachrichtigung bei neuen Nachrichten</p>
              </div>
              <Switch
                checked={preferences.team_messages}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, team_messages: checked })
                }
              />
            </div>

            {/* Daily Summary */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-gray-900">Tägliche Zusammenfassung</p>
                <p className="text-sm text-gray-600">Eine tägliche Zusammenfassung morgens um 8 Uhr</p>
              </div>
              <Switch
                checked={preferences.daily_summary}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, daily_summary: checked })
                }
              />
            </div>
          </div>
        </Card>

        {/* Quiet Hours */}
        <Card className="p-6 space-y-4">
          <div className="mb-4">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <Badge variant="outline">Ruhezeiten</Badge>
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-gray-900">Ruhezeiten aktivieren</p>
                <p className="text-sm text-gray-600">Keine Benachrichtigungen während Ruhezeiten</p>
              </div>
              <Switch
                checked={preferences.quiet_hours_enabled}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, quiet_hours_enabled: checked })
                }
              />
            </div>

            {preferences.quiet_hours_enabled && (
              <div className="grid grid-cols-2 gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                <div>
                  <label className="text-sm font-medium text-gray-900 block mb-1">
                    Von (Uhrzeit)
                  </label>
                  <input
                    type="time"
                    value={preferences.quiet_hours_start}
                    onChange={(e) =>
                      setPreferences({
                        ...preferences,
                        quiet_hours_start: e.target.value
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-900 block mb-1">
                    Bis (Uhrzeit)
                  </label>
                  <input
                    type="time"
                    value={preferences.quiet_hours_end}
                    onChange={(e) =>
                      setPreferences({
                        ...preferences,
                        quiet_hours_end: e.target.value
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Save Button */}
        <Button
          onClick={handleSave}
          disabled={saving}
          className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-base font-medium"
        >
          <Save className="w-4 h-4 mr-2" />
          {saving ? 'Wird gespeichert...' : 'Einstellungen speichern'}
        </Button>

        {/* Info */}
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="flex gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-medium">Hinweis:</p>
              <p className="mt-1">
                Notfall-Benachrichtigungen werden auch außerhalb von Ruhezeiten gesendet, um sicherzustellen, dass kritische Probleme nicht übersehen werden.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}