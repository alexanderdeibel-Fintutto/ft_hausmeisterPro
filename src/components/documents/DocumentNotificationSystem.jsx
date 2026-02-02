import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Bell, Plus, Trash2, Loader } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentNotificationSystem({ document }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newNotification, setNewNotification] = useState({
    event: 'on_access',
    recipient: '',
    notificationType: 'email',
    frequency: 'immediate'
  });
  const [isSaving, setIsSaving] = useState(false);

  const EVENTS = {
    on_access: 'Beim Zugriff',
    on_share: 'Beim Teilen',
    on_modify: 'Bei Änderung',
    on_download: 'Beim Download',
    on_expiry: 'Bei Ablauf',
    on_status_change: 'Bei Statusänderung'
  };

  const NOTIFICATION_TYPES = {
    email: 'Email',
    slack: 'Slack',
    teams: 'Teams',
    push: 'Push-Benachrichtigung'
  };

  const FREQUENCIES = {
    immediate: 'Sofort',
    daily: 'Täglich',
    weekly: 'Wöchentlich',
    digest: 'Digest'
  };

  useEffect(() => {
    loadNotifications();
  }, [document?.id]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const notifs = await base44.asServiceRole.entities.Notification.filter(
        { related_entity_id: document?.id },
        '-created_date',
        20
      );
      setNotifications(notifs || []);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNotification = async () => {
    if (!newNotification.recipient.trim()) {
      toast.error('Empfänger erforderlich');
      return;
    }

    setIsSaving(true);
    try {
      const user = await base44.auth.me();
      
      await base44.asServiceRole.entities.Notification.create({
        user_email: newNotification.recipient,
        type: newNotification.notificationType,
        title: `${EVENTS[newNotification.event]} - ${document.title}`,
        message: `Sie werden benachrichtigt: ${EVENTS[newNotification.event].toLowerCase()}`,
        related_entity_type: 'Document',
        related_entity_id: document?.id,
        source_app: 'hausmeisterpro',
        send_email: newNotification.notificationType === 'email',
        is_read: false
      });

      toast.success('Benachrichtigung erstellt');
      setNewNotification({ event: 'on_access', recipient: '', notificationType: 'email', frequency: 'immediate' });
      setShowCreate(false);
      loadNotifications();
    } catch (error) {
      console.error('Create error:', error);
      toast.error('Fehler beim Erstellen');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      await base44.asServiceRole.entities.Notification.delete(id);
      toast.success('Benachrichtigung gelöscht');
      loadNotifications();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  if (loading) {
    return <div className="text-center py-4 text-gray-500 text-sm">Lädt...</div>;
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <Bell className="w-4 h-4" />
          Benachrichtigungen ({notifications.length})
        </CardTitle>
        <Button
          onClick={() => setShowCreate(!showCreate)}
          size="sm"
          className="gap-1"
        >
          <Plus className="w-4 h-4" />
          Neu
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Create Form */}
        {showCreate && (
          <div className="space-y-2 p-3 bg-gray-50 rounded border-2 border-gray-200">
            <Select value={newNotification.event} onValueChange={(v) => setNewNotification({ ...newNotification, event: v })}>
              <SelectTrigger className="text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(EVENTS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              placeholder="Email oder Benutzer"
              value={newNotification.recipient}
              onChange={(e) => setNewNotification({ ...newNotification, recipient: e.target.value })}
              className="text-sm"
            />

            <Select value={newNotification.notificationType} onValueChange={(v) => setNewNotification({ ...newNotification, notificationType: v })}>
              <SelectTrigger className="text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(NOTIFICATION_TYPES).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={newNotification.frequency} onValueChange={(v) => setNewNotification({ ...newNotification, frequency: v })}>
              <SelectTrigger className="text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(FREQUENCIES).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button onClick={handleCreateNotification} disabled={isSaving} className="flex-1">
                Erstellen
              </Button>
              <Button onClick={() => setShowCreate(false)} variant="outline" className="flex-1">
                Abbrechen
              </Button>
            </div>
          </div>
        )}

        {/* Notifications List */}
        {notifications.length > 0 ? (
          <div className="space-y-2">
            {notifications.map(notif => (
              <div key={notif.id} className="p-3 border border-gray-200 rounded space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900">{notif.user_email}</p>
                    <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                    <div className="flex gap-1 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {NOTIFICATION_TYPES[notif.type]}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleDeleteNotification(notif.id)}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-xs py-3">Keine Benachrichtigungen</p>
        )}
      </CardContent>
    </Card>
  );
}