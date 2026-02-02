/**
 * Notification Preferences - Benachrichtigungseinstellungen
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import useAuth from '../components/useAuth';
import { Bell, Mail, Smartphone, CheckCircle, Save, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

export default function NotificationPreferences() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Lade aktuelle Einstellungen
  const { data: preferences, isLoading } = useQuery({
    queryKey: ['notificationPreferences', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const userData = await base44.auth.me();
      return userData.notification_preferences || {
        email: {
          taskAssigned: true,
          taskCompleted: true,
          invitationAccepted: true,
          maintenanceDue: true,
          teamUpdates: true
        },
        push: {
          taskAssigned: true,
          taskCompleted: false,
          invitationAccepted: true,
          maintenanceDue: true,
          teamUpdates: false
        },
        inApp: {
          taskAssigned: true,
          taskCompleted: true,
          invitationAccepted: true,
          maintenanceDue: true,
          teamUpdates: true
        }
      };
    },
    enabled: !!user?.id
  });

  const [settings, setSettings] = useState(preferences);

  // Update wenn Daten geladen wurden
  useState(() => {
    if (preferences) {
      setSettings(preferences);
    }
  }, [preferences]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      await base44.auth.updateMe({
        notification_preferences: data
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificationPreferences'] });
      toast.success('Einstellungen gespeichert');
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  const handleToggle = (channel, type) => {
    setSettings(prev => ({
      ...prev,
      [channel]: {
        ...prev[channel],
        [type]: !prev[channel][type]
      }
    }));
  };

  const handleSave = () => {
    saveMutation.mutate(settings);
  };

  if (isLoading || !settings) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Wird geladen...</p>
      </div>
    );
  }

  const notificationTypes = [
    {
      key: 'taskAssigned',
      label: 'Neue Aufgabe zugewiesen',
      description: 'Benachrichtigung wenn dir eine Aufgabe zugewiesen wird'
    },
    {
      key: 'taskCompleted',
      label: 'Aufgabe abgeschlossen',
      description: 'Benachrichtigung wenn eine Aufgabe abgeschlossen wurde'
    },
    {
      key: 'invitationAccepted',
      label: 'Einladung angenommen',
      description: 'Benachrichtigung wenn jemand eine Einladung annimmt'
    },
    {
      key: 'maintenanceDue',
      label: 'Wartung fällig',
      description: 'Erinnerung an anstehende Wartungsarbeiten'
    },
    {
      key: 'teamUpdates',
      label: 'Team-Updates',
      description: 'Allgemeine Updates und Ankündigungen'
    }
  ];

  return (
    <div className="space-y-6 p-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Bell className="h-8 w-8" />
          Benachrichtigungen
        </h1>
        <p className="text-gray-600 mt-1">
          Verwalte deine Benachrichtigungseinstellungen
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Benachrichtigungskanäle</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {notificationTypes.map((type) => (
              <div key={type.key} className="border-b pb-6 last:border-b-0 last:pb-0">
                <div className="mb-3">
                  <h3 className="font-medium text-gray-900">{type.label}</h3>
                  <p className="text-sm text-gray-600">{type.description}</p>
                </div>
                
                <div className="grid md:grid-cols-3 gap-4">
                  {/* E-Mail */}
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium">E-Mail</span>
                    </div>
                    <Switch
                      checked={settings.email[type.key]}
                      onCheckedChange={() => handleToggle('email', type.key)}
                    />
                  </div>

                  {/* Push */}
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium">Push</span>
                    </div>
                    <Switch
                      checked={settings.push[type.key]}
                      onCheckedChange={() => handleToggle('push', type.key)}
                    />
                  </div>

                  {/* In-App */}
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <Bell className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium">In-App</span>
                    </div>
                    <Switch
                      checked={settings.inApp[type.key]}
                      onCheckedChange={() => handleToggle('inApp', type.key)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button
          onClick={handleSave}
          disabled={saveMutation.isPending}
          className="gap-2"
        >
          {saveMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Wird gespeichert...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Einstellungen speichern
            </>
          )}
        </Button>
      </div>
    </div>
  );
}