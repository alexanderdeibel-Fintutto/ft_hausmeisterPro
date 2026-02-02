import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Send, MessageCircle, AlertCircle, Loader, Save, Trash2, Heart } from 'lucide-react';
import { callKIService } from '../../functions/kiChatService';
import { useSubscription } from '@/components/integrations/stripe/hooks';
import { toast } from 'sonner';
import WritingSuggestions from '@/components/mietrecht/WritingSuggestions';

export default function MietrechtChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [conversationId, setConversationId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const messagesEndRef = useRef(null);
  const { subscription } = useSubscription();
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (err) {
      console.error('Error loading user:', err);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setError(null);
    setLoading(true);

    try {
      const result = await base44.functions.invoke('mietrechtChat', {
        message: userMessage,
        conversation_type: 'mietrecht',
        conversation_id: conversationId,
        user_tier: subscription?.tier || 'free'
      });

      if (result.data?.success) {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: result.data.response || result.data.message 
        }]);
      } else {
        setError(result.data?.error || 'Fehler bei der KI-Antwort');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConversation = async () => {
    if (messages.length === 0 || !user) return;

    setIsSaving(true);
    try {
      const title = messages[0]?.content?.substring(0, 50) + '...' || 'Mietrecht Frage';
      
      if (conversationId) {
        // Update existing
        await base44.entities.MietrechtConversation.update(conversationId, {
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content,
            timestamp: new Date().toISOString()
          }))
        });
        toast.success('Konversation aktualisiert');
      } else {
        // Create new
        const result = await base44.entities.MietrechtConversation.create({
          user_id: user.id,
          title: title,
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content,
            timestamp: new Date().toISOString()
          }))
        });
        setConversationId(result.id);
        toast.success('Konversation gespeichert');
      }
    } catch (err) {
      console.error('Error saving:', err);
      toast.error('Fehler beim Speichern');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setConversationId(null);
    setInput('');
  };

  const handleMarkAsFavorite = async (messageIndex) => {
    if (!conversationId) return;

    try {
      const conv = await base44.entities.MietrechtConversation.get(conversationId);
      const favoriteAnswers = conv.favorite_answers || [];
      
      const alreadyFavorited = favoriteAnswers.some(fa => fa.message_index === messageIndex);
      if (!alreadyFavorited) {
        favoriteAnswers.push({
          message_index: messageIndex,
          content: messages[messageIndex].content,
          marked_at: new Date().toISOString()
        });
        await base44.entities.MietrechtConversation.update(conversationId, {
          favorite_answers: favoriteAnswers
        });
        toast.success('Antwort als Favorit markiert');
      }
    } catch (err) {
      toast.error('Fehler beim Markieren');
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg border">
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MessageCircle className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="font-semibold text-gray-900">Mietrecht-Assistent</h3>
            <p className="text-sm text-gray-600">Fragen Sie zum deutschen Mietrecht</p>
          </div>
        </div>
        <div className="flex gap-2">
          {messages.length > 0 && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={handleSaveConversation}
                disabled={isSaving}
                title="Konversation speichern"
              >
                <Save className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleClearChat}
                title="Chat löschen"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <MessageCircle className="w-12 h-12 mb-3 text-gray-300" />
            <p className="text-center">Starten Sie ein Gespräch über Mietrecht</p>
            <p className="text-xs text-gray-400 mt-1">z.B. Kaution, Nebenkostenabrechnung, Kündigung...</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} group`}
          >
            <div className="flex gap-2 items-end">
              <div
                className={`max-w-[70%] rounded-lg p-3 ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                <p className="text-sm">{msg.content}</p>
              </div>
              {msg.role === 'assistant' && (
                <button
                  onClick={() => handleMarkAsFavorite(idx)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1"
                  title="Als Favorit markieren"
                >
                  <Heart className="w-4 h-4 text-gray-400 hover:text-red-500" />
                </button>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg p-3">
              <div className="flex items-center gap-2">
                <Loader className="w-4 h-4 animate-spin text-gray-600" />
                <span className="text-sm text-gray-600">Antwort wird generiert...</span>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="flex justify-start">
            <Card className="w-full max-w-[70%] border-red-200 bg-red-50">
              <CardContent className="p-3 flex gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </CardContent>
            </Card>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} className="p-4 border-t bg-gray-50">
        <WritingSuggestions 
          text={input}
          onApplySuggestion={(improved) => setInput(improved)}
        />
        <div className="flex gap-2 mt-3">
          <Textarea
            placeholder="Ihre Frage zum Mietrecht..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
              }
            }}
            className="resize-none"
            rows={2}
            disabled={loading}
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}