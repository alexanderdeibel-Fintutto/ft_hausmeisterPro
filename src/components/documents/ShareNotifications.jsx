import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Mail, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function ShareNotifications({ share, document, onNotificationSent }) {
  const [email, setEmail] = useState(share?.shared_with_email || '');
  const [messageType, setMessageType] = useState('share_notification');
  const [customMessage, setCustomMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSendNotification = async () => {
    if (!email) {
      toast.error('Email erforderlich');
      return;
    }

    setIsSending(true);
    try {
      // Send email notification
      const emailBody = {
        'share_notification': `Das Dokument "${document.title}" wurde mit dir geteilt.\n\n${customMessage}`,
        'share_reminder': `Erinnerung: Das Dokument "${document.title}" wurde dir am ${new Date(share?.created_date).toLocaleDateString('de-DE')} geteilt.`,
        'access_granted': `Dir wurde Zugriff auf "${document.title}" gewährt.\n\n${customMessage}`
      };

      await base44.integrations.Core.SendEmail({
        to: email,
        subject: `Dokument geteilt: ${document.title}`,
        body: emailBody[messageType] || emailBody.share_notification
      });

      // Log the notification
      await base44.asServiceRole.entities.Notification.create({
        user_email: email,
        type: messageType === 'share_notification' ? 'document_shared' : 'document_expired',
        title: `Dokument geteilt: ${document.title}`,
        message: customMessage || 'Dokument wurde mit dir geteilt',
        related_entity_type: 'Document',
        related_entity_id: document.id,
        source_app: 'core',
        is_read: false,
        send_email: true
      });

      toast.success('Benachrichtigung versendet');
      setCustomMessage('');
      onNotificationSent?.();
    } catch (error) {
      console.error('Send notification error:', error);
      toast.error('Fehler beim Versenden der Benachrichtigung');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Mail className="w-4 h-4" />
          Benachrichtigung versenden
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-xs font-medium text-gray-700">An</label>
          <Input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="mt-1 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-gray-700">Benachrichtigungstyp</label>
          <Select value={messageType} onValueChange={setMessageType}>
            <SelectTrigger className="mt-1 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="share_notification">Freigabe-Benachrichtigung</SelectItem>
              <SelectItem value="share_reminder">Erinnerung</SelectItem>
              <SelectItem value="access_granted">Zugriff gewährt</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-xs font-medium text-gray-700">Nachricht (optional)</label>
          <textarea
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            placeholder="Nachricht hinzufügen..."
            className="mt-1 w-full text-sm border border-gray-300 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="3"
          />
        </div>

        <Button
          onClick={handleSendNotification}
          disabled={isSending || !email}
          className="w-full gap-2"
        >
          <Send className="w-4 h-4" />
          {isSending ? 'Wird versendet...' : 'Versenden'}
        </Button>
      </CardContent>
    </Card>
  );
}