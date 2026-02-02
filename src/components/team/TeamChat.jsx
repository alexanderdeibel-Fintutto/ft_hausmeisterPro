import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageCircle, Send, Trash2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const CHANNELS = ['general', 'announcements', 'random'];

export default function TeamChat({ teamId }) {
  const [selectedChannel, setSelectedChannel] = useState('general');
  const [newMessage, setNewMessage] = useState('');
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => {});
  }, []);

  const { data: messages = [] } = useQuery({
    queryKey: ['teamMessages', teamId, selectedChannel],
    queryFn: () => base44.entities.TeamMessage.filter({ 
      team_id: teamId,
      channel: selectedChannel
    }, '-created_date', 50),
    refetchInterval: 3000
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TeamMessage.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamMessages', teamId, selectedChannel] });
      setNewMessage('');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TeamMessage.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teamMessages', teamId, selectedChannel] })
  });

  const handleSendMessage = () => {
    if (!newMessage.trim() || !user) return;
    createMutation.mutate({
      team_id: teamId,
      author_email: user.email,
      content: newMessage,
      channel: selectedChannel
    });
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-lg border">
      {/* Channels */}
      <div className="flex gap-2 p-4 border-b bg-gray-50">
        {CHANNELS.map(ch => (
          <Button
            key={ch}
            onClick={() => setSelectedChannel(ch)}
            variant={selectedChannel === ch ? 'default' : 'outline'}
            size="sm"
          >
            #{ch}
          </Button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <p className="text-center text-gray-500 text-sm py-8">
            Noch keine Nachrichten. Starten Sie eine Konversation!
          </p>
        ) : (
          messages.reverse().map(msg => (
            <div key={msg.id} className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-medium text-sm text-gray-900">{msg.author_email}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {format(new Date(msg.created_date), 'dd.MM.yyyy HH:mm', { locale: de })}
                  </p>
                </div>
                {user?.email === msg.author_email && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteMutation.mutate(msg.id)}
                  >
                    <Trash2 className="w-3 h-3 text-red-500" />
                  </Button>
                )}
              </div>
              <p className="text-sm text-gray-700 mt-2">{msg.content}</p>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t flex gap-2">
        <Input
          placeholder="Nachricht schreiben..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
        />
        <Button onClick={handleSendMessage} size="icon">
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}