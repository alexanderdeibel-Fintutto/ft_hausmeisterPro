import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../services/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Send, AlertCircle, Eye, EyeOff, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';

export default function TenantCommunication({ unitId, tenantEmail }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    loadMessages();
    scrollToBottom();

    // Subscribe to real-time updates
    const subscription = supabase
      .channel(`tenant-chat-${unitId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'team_messages',
          filter: `unit_id=eq.${unitId}`
        },
        (payload) => {
          setMessages(prev => [...prev, payload.new]);
          scrollToBottom();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [unitId]);

  const loadMessages = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('team_messages')
        .select('*')
        .eq('unit_id', unitId)
        .order('created_at', { ascending: true })
        .limit(50);

      if (error) throw error;
      setMessages(data || []);

      // Mark all messages as read
      if (data && data.length > 0) {
        markAllAsRead(data);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const markAllAsRead = async (msgs) => {
    try {
      const unreadMsgs = msgs.filter(
        m => m.read_by && !m.read_by.includes(tenantEmail)
      );

      for (const msg of unreadMsgs) {
        const readBy = msg.read_by || [];
        if (!readBy.includes(tenantEmail)) {
          await supabase
            .from('team_messages')
            .update({ read_by: [...readBy, tenantEmail] })
            .eq('id', msg.id);
        }
      }
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!messageText.trim()) return;

    try {
      setSending(true);

      const { error } = await supabase.from('team_messages').insert({
        unit_id: unitId,
        sender_id: tenantEmail,
        sender_name: 'Mieter',
        message: messageText,
        sender_type: 'tenant',
        read_by: [tenantEmail]
      });

      if (error) throw error;

      setMessageText('');
      toast.success('Nachricht gesendet');
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Fehler beim Senden');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Wird geladen...</div>;
  }

  return (
    <div className="flex flex-col h-screen max-h-96 bg-white rounded-lg border border-gray-200">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">Noch keine Nachrichten</p>
            <p className="text-gray-400 text-xs mt-1">
              Stellen Sie eine Frage und der Hausmeister wird antworten
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isFromTenant = msg.sender_type === 'tenant' || msg.sender_id === tenantEmail;
            const readCount = msg.read_by?.length || 0;

            return (
              <div
                key={msg.id || idx}
                className={`flex ${isFromTenant ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    isFromTenant
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {!isFromTenant && (
                    <p className="text-xs font-medium mb-1 opacity-75">
                      {msg.sender_name || 'Hausmeister'}
                    </p>
                  )}
                  <p className="text-sm break-words">{msg.message}</p>
                  <div className={`text-xs mt-1 flex items-center justify-between gap-2 ${
                    isFromTenant ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    <span>{format(new Date(msg.created_at), 'HH:mm', { locale: de })}</span>
                    {isFromTenant && (
                      <div className="flex items-center gap-1">
                        {readCount > 1 ? (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>{readCount}</span>
                          </>
                        ) : (
                          <EyeOff className="w-3 h-3" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Nachricht schreiben..."
            disabled={sending}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          />
          <Button
            type="submit"
            disabled={sending || !messageText.trim()}
            className="bg-blue-600 hover:bg-blue-700 px-4"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}