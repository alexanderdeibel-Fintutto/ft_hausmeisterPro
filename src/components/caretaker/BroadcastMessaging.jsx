import React, { useState } from 'react';
import { supabase } from '../services/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Send, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function BroadcastMessaging({ buildingId, orgId }) {
  const [activeTab, setActiveTab] = useState('instant');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('normal');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('09:00');
  const [sending, setSending] = useState(false);

  const handleSendInstant = async () => {
    if (!message.trim()) {
      toast.error('Nachricht erforderlich');
      return;
    }

    try {
      setSending(true);

      const { data: user } = await supabase.auth.getUser();

      const { error } = await supabase.from('group_messages').insert({
        building_id: buildingId,
        org_id: orgId,
        sender_email: user.user.email,
        sender_name: 'Hausmeister',
        message: message,
        is_broadcast: true,
        priority: priority,
        read_by: [user.user.email]
      });

      if (error) throw error;

      toast.success('Ankündigung an alle Mieter gesendet!');
      setMessage('');
      setPriority('normal');
    } catch (error) {
      console.error('Error sending broadcast:', error);
      toast.error('Fehler beim Senden');
    } finally {
      setSending(false);
    }
  };

  const handleScheduleMessage = async () => {
    if (!message.trim()) {
      toast.error('Nachricht erforderlich');
      return;
    }

    if (!scheduledDate) {
      toast.error('Datum erforderlich');
      return;
    }

    try {
      setSending(true);

      const { data: user } = await supabase.auth.getUser();
      const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`);

      const { error } = await supabase.from('scheduled_messages').insert({
        building_id: buildingId,
        org_id: orgId,
        sender_email: user.user.email,
        message: message,
        priority: priority,
        scheduled_at: scheduledAt.toISOString(),
        status: 'scheduled'
      });

      if (error) throw error;

      toast.success(
        `Nachricht geplant für ${scheduledDate} um ${scheduledTime} Uhr`
      );
      setMessage('');
      setScheduledDate('');
      setScheduledTime('09:00');
      setPriority('normal');
    } catch (error) {
      console.error('Error scheduling message:', error);
      toast.error('Fehler beim Planen');
    } finally {
      setSending(false);
    }
  };

  const priorityStyles = {
    normal: 'bg-blue-50 border-blue-200',
    high: 'bg-orange-50 border-orange-200',
    emergency: 'bg-red-50 border-red-200'
  };

  return (
    <Card className="p-6 border-gray-200">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Send className="w-5 h-5 text-blue-600" />
        Ankündigungen & Benachrichtigungen
      </h3>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="instant" className="flex items-center gap-2">
            <Send className="w-4 h-4" />
            Sofort
          </TabsTrigger>
          <TabsTrigger value="scheduled" className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Geplant
          </TabsTrigger>
        </TabsList>

        {/* Instant Messages */}
        <TabsContent value="instant" className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Nachricht
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Schreiben Sie Ihre Ankündigung hier..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows="4"
            />
            <p className="text-xs text-gray-500 mt-1">
              {message.length} Zeichen
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Priorität
            </label>
            <div className="flex gap-2">
              {[
                { value: 'normal', label: 'Normal', icon: '💬' },
                { value: 'high', label: 'Wichtig', icon: '⚠️' },
                { value: 'emergency', label: 'Notfall', icon: '🚨' }
              ].map(p => (
                <button
                  key={p.value}
                  onClick={() => setPriority(p.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                    priority === p.value
                      ? `${priorityStyles[p.value]} ring-2 ring-offset-2`
                      : 'bg-gray-100 text-gray-700 border-gray-200'
                  }`}
                >
                  {p.icon} {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className={`p-3 rounded-lg border ${priorityStyles[priority]}`}>
            <p className="text-sm text-gray-700">
              ℹ️ Diese Nachricht wird sofort an alle Mieter dieses Gebäudes gesendet.
            </p>
          </div>

          <Button
            onClick={handleSendInstant}
            disabled={sending || !message.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700 h-10 font-medium"
          >
            <Send className="w-4 h-4 mr-2" />
            {sending ? 'Wird gesendet...' : 'Sofort senden'}
          </Button>
        </TabsContent>

        {/* Scheduled Messages */}
        <TabsContent value="scheduled" className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Nachricht
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Schreiben Sie Ihre geplante Ankündigung hier..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows="4"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Datum
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Uhrzeit
              </label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Priorität
            </label>
            <div className="flex gap-2">
              {[
                { value: 'normal', label: 'Normal', icon: '💬' },
                { value: 'high', label: 'Wichtig', icon: '⚠️' },
                { value: 'emergency', label: 'Notfall', icon: '🚨' }
              ].map(p => (
                <button
                  key={p.value}
                  onClick={() => setPriority(p.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                    priority === p.value
                      ? `${priorityStyles[p.value]} ring-2 ring-offset-2`
                      : 'bg-gray-100 text-gray-700 border-gray-200'
                  }`}
                >
                  {p.icon} {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-900">
              ℹ️ Die Nachricht wird zu dem geplanten Zeitpunkt an alle Mieter gesendet.
            </p>
          </div>

          <Button
            onClick={handleScheduleMessage}
            disabled={sending || !message.trim() || !scheduledDate}
            className="w-full bg-blue-600 hover:bg-blue-700 h-10 font-medium"
          >
            <Clock className="w-4 h-4 mr-2" />
            {sending ? 'Wird geplant...' : 'Nachricht planen'}
          </Button>
        </TabsContent>
      </Tabs>
    </Card>
  );
}