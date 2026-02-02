import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Lock, MessageCircle, Loader } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function SharedConversation() {
  const [searchParams] = useSearchParams();
  const shareToken = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [conversation, setConversation] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    verifyShare();
  }, [shareToken]);

  const verifyShare = async () => {
    try {
      setLoading(true);
      // Hole Share-Daten
      const shares = await base44.entities.ConversationShare.filter({
        share_token: shareToken,
        is_active: true
      }, undefined, 1);

      if (!shares || shares.length === 0) {
        setError('Share-Link nicht gefunden oder abgelaufen');
        setLoading(false);
        return;
      }

      const share = shares[0];

      // Prüfe Ablauf
      if (share.expires_at && new Date(share.expires_at) < new Date()) {
        setError('Share-Link ist abgelaufen');
        setLoading(false);
        return;
      }

      // Falls Passwort erforderlich, frage ab
      if (share.password_required) {
        setAuthenticated(false);
        setLoading(false);
        return;
      }

      // Lade Konversation
      const conv = await base44.entities.MietrechtConversation.filter(
        { id: share.conversation_id },
        undefined,
        1
      );

      if (conv && conv.length > 0) {
        setConversation(conv[0]);
        setAuthenticated(true);
      }

      // Aktualisiere Zugriffszähler
      await base44.entities.ConversationShare.update(share.id, {
        access_count: (share.access_count || 0) + 1,
        last_accessed: new Date().toISOString()
      });
    } catch (err) {
      setError('Fehler beim Laden des Share-Links');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      // Hash das eingegebene Passwort
      const encoder = new TextEncoder();
      const data = encoder.encode(password);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const passwordHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      // Prüfe Share
      const shares = await base44.entities.ConversationShare.filter({
        share_token: shareToken,
        is_active: true,
        password: passwordHash
      }, undefined, 1);

      if (!shares || shares.length === 0) {
        toast.error('Falsches Passwort');
        setLoading(false);
        return;
      }

      const share = shares[0];
      const conv = await base44.entities.MietrechtConversation.filter(
        { id: share.conversation_id },
        undefined,
        1
      );

      if (conv && conv.length > 0) {
        setConversation(conv[0]);
        setAuthenticated(true);
      }
    } catch (err) {
      toast.error('Fehler beim Authentifizieren');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-red-200 bg-red-50">
          <CardContent className="pt-6 text-center">
            <p className="text-red-900 font-medium">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-amber-600" />
              Passwort erforderlich
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Passwort eingeben"
                disabled={loading}
                autoFocus
              />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? <Loader className="w-4 h-4 animate-spin mr-2" /> : null}
                Zugriff
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3 mb-2">
            <MessageCircle className="w-8 h-8 text-indigo-600" />
            {conversation?.title}
          </h1>
          <p className="text-gray-600">
            {format(new Date(conversation?.created_date), 'PPpp', { locale: de })}
          </p>
        </div>

        {/* Messages */}
        <div className="space-y-4">
          {conversation?.messages?.map((msg, idx) => (
            <Card key={idx} className={msg.role === 'user' ? 'bg-blue-50' : 'bg-white'}>
              <CardContent className="pt-6">
                <p className="text-xs font-semibold text-gray-500 mb-2">
                  {msg.role === 'user' ? '👤 Frage' : '🤖 Antwort'}
                  {msg.timestamp && (
                    <span className="ml-2">
                      {format(new Date(msg.timestamp), 'p', { locale: de })}
                    </span>
                  )}
                </p>
                <p className="text-gray-900 text-sm leading-relaxed">{msg.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tags */}
        {conversation?.tags && conversation.tags.length > 0 && (
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs font-semibold text-blue-900 mb-2">Tags:</p>
            <div className="flex flex-wrap gap-2">
              {conversation.tags.map(tag => (
                <span key={tag} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}