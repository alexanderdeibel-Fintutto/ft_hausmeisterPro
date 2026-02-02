import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function MietrechtFavorites() {
  const [favoriteAnswers, setFavoriteAnswers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const user = await base44.auth.me();
      const conversations = await base44.entities.MietrechtConversation.filter({
        user_id: user.id,
        is_archived: false
      }, '-created_date', 100);

      const allFavorites = [];
      conversations.forEach(conv => {
        if (conv.favorite_answers && conv.favorite_answers.length > 0) {
          conv.favorite_answers.forEach(fav => {
            allFavorites.push({
              ...fav,
              conversation_id: conv.id,
              conversation_title: conv.title
            });
          });
        }
      });

      setFavoriteAnswers(allFavorites);
    } catch (err) {
      console.error('Error:', err);
      toast.error('Fehler beim Laden der Favoriten');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToClipboard = async (content) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success('Kopiert!');
    } catch (err) {
      toast.error('Fehler beim Kopieren');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <a href={createPageUrl('MietrechtConversations')} className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Zurück zu Konversationen
          </a>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Heart className="w-8 h-8 text-red-500" fill="currentColor" />
            Markierte Antworten
          </h1>
          <p className="text-gray-600 mt-2">Alle deine als Favorit markierten Rechtsfragen und Antworten</p>
        </div>

        {/* Favoriten Liste */}
        {favoriteAnswers.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Heart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Noch keine favorisierten Antworten</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {favoriteAnswers.map((answer, idx) => (
              <Card key={idx} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <a
                        href={createPageUrl(`MietrechtConversationDetail?id=${answer.conversation_id}`)}
                        className="text-indigo-600 hover:text-indigo-700 font-semibold"
                      >
                        {answer.conversation_title}
                      </a>
                      <p className="text-sm text-gray-500 mt-1">
                        {format(new Date(answer.marked_at), 'PPpp', { locale: de })}
                      </p>
                    </div>
                    <Heart className="w-5 h-5 text-red-500" fill="currentColor" />
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <p className="text-gray-800 whitespace-pre-wrap text-sm leading-relaxed">
                      {answer.content}
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyToClipboard(answer.content)}
                  >
                    In Zwischenablage kopieren
                  </Button>
                </CardContent>
              </Card>
            ))}

            {/* Stats */}
            <div className="text-center text-sm text-gray-500 mt-8">
              {favoriteAnswers.length} markierte Antwort{favoriteAnswers.length !== 1 ? 'en' : ''}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}