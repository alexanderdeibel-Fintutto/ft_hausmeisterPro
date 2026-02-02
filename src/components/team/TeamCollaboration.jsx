/**
 * Team Collaboration - Team-Zusammenarbeit und schnelle Kommunikation
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import useAuth from '../useAuth';
import { MessageSquare, Send, Users, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function TeamCollaboration() {
  const { org } = useAccess();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');

  // Hole Team-Nachrichten
  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['teamMessages', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];
      return base44.entities.TeamMessage.filter(
        { org_id: org.id },
        '-created_date',
        50
      ).catch(() => []);
    },
    enabled: !!org?.id,
    refetchInterval: 10000 // Alle 10 Sekunden aktualisieren
  });

  // Nachricht senden
  const sendMutation = useMutation({
    mutationFn: async (text) => {
      await base44.entities.TeamMessage.create({
        org_id: org.id,
        message: text,
        created_by: user.email
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamMessages'] });
      setMessage('');
    },
    onError: (err) => {
      toast.error('Fehler beim Senden: ' + err.message);
    }
  });

  const handleSend = () => {
    if (!message.trim()) return;
    sendMutation.mutate(message);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Team-Chat
          {messages.length > 0 && (
            <Badge variant="secondary">{messages.length}</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col overflow-hidden">
        {/* Nachrichten */}
        <div className="flex-1 overflow-y-auto space-y-3 mb-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Users className="h-12 w-12 text-gray-300 mb-2" />
              <p className="text-gray-500">Noch keine Nachrichten</p>
              <p className="text-xs text-gray-400">Starte die Konversation!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isOwn = msg.created_by === user?.email;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      isOwn
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    {!isOwn && (
                      <p className="text-xs font-medium mb-1 opacity-75">
                        {msg.created_by}
                      </p>
                    )}
                    <p className="text-sm">{msg.message}</p>
                    <p
                      className={`text-xs mt-1 ${
                        isOwn ? 'text-blue-100' : 'text-gray-500'
                      }`}
                    >
                      {format(new Date(msg.created_date), 'HH:mm', { locale: de })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Eingabefeld */}
        <div className="flex gap-2">
          <Input
            placeholder="Nachricht eingeben..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={sendMutation.isPending}
          />
          <Button
            onClick={handleSend}
            disabled={!message.trim() || sendMutation.isPending}
            size="icon"
          >
            {sendMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}