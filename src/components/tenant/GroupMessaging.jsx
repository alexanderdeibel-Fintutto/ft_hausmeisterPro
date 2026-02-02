import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../services/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Users, Send, Eye, EyeOff } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';

export default function GroupMessaging({ buildingId, currentUserEmail }) {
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
      .channel(`group-chat-${buildingId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'group_messages',
          filter: `building_id=eq.${buildingId}`
        },
        (payload) => {
          setMessages(prev => [...prev, payload.new]);
          scrollToBottom();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'group_messages',
          filter: `building_id=eq.${buildingId}`
        },
        (payload) => {
          setMessages(prev =>
            prev.map(m => (m.id === payload.new.id ? payload.new : m))
          );
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [buildingId]);

  const loadMessages = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('group_messages')
        .select('*')
        .eq('building_id', buildingId)
        .order('created_at', { ascending: true })
        .limit(100);

      if (error) throw error;
      setMessages(data || []);

      // Mark messages as read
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
        m => m.read_by && !m.read_by.includes(currentUserEmail)
      );

      for (const msg of unreadMsgs) {
        const readBy = msg.read_by || [];
        if (!readBy.includes(currentUserEmail)) {
          await supabase
            .from('group_messages')
            .update({ read_by: [...readBy, currentUserEmail] })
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

      const { data: user } = await supabase.auth.getUser();

      const { error } = await supabase.from('group_messages').insert({
        building_id: buildingId,
        sender_email: user.user.email,
        sender_name: user.user.user_metadata?.full_name || 'Mieter',
        message: messageText,
        is_broadcast: false,
        read_by: [user.user.email]
      });

      if (error) throw error;

      setMessageText('');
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
    <div className="flex flex-col bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          <h3 className="font-bold text-gray-900">Gebäude-Ankündigungen & Diskussionen</h3>
        </div>
        <p className="text-xs text-gray-600 mt-1">Austausch mit allen Mietern und dem Hausmeister</p>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-96">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">Noch keine Nachrichten</p>
          </div>
        ) : (
          messages.map((msg) => {
            const readCount = msg.read_by?.length || 0;
            const isOwnMessage = msg.sender_email === currentUserEmail;

            return (
              <div
                key={msg.id}
                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.is_broadcast
                      ? 'bg-red-50 border border-red-200'
                      : isOwnMessage
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {msg.is_broadcast && (
                    <p className="text-xs font-bold text-red-700 mb-1">📢 ANKÜNDIGUNG</p>
                  )}

                  {!isOwnMessage && (
                    <p className={`text-xs font-medium mb-1 ${
                      msg.is_broadcast ? 'text-red-700' : 'opacity-75'
                    }`}>
                      {msg.sender_name}
                    </p>
                  )}

                  <p className="text-sm break-words">{msg.message}</p>

                  <div className={`text-xs mt-1 flex items-center justify-between gap-2 ${
                    isOwnMessage ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    <span>{format(new Date(msg.created_at), 'HH:mm', { locale: de })}</span>
                    {isOwnMessage && (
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
            placeholder="Nachricht an alle schreiben..."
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