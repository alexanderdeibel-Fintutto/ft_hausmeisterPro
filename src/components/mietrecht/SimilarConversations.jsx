import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function SimilarConversations({ conversationId }) {
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSimilar();
  }, [conversationId]);

  const loadSimilar = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('findSimilarConversations', {
        conversation_id: conversationId,
        limit: 5
      });
      setSimilar(response.data?.similar_conversations || []);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return null;
  if (similar.length === 0) return null;

  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-indigo-600" />
        Ähnliche Konversationen
      </h3>
      <div className="grid gap-3">
        {similar.map(conv => (
          <Link key={conv.id} to={createPageUrl(`MietrechtConversationDetail?id=${conv.id}`)}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-sm text-indigo-600">{conv.title}</CardTitle>
                  {conv.topic && (
                    <Badge variant="secondary" className="text-xs ml-2">{conv.topic}</Badge>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {format(new Date(conv.created_date), 'PPp', { locale: de })}
                </p>
              </CardHeader>
              <CardContent className="pb-3">
                <p className="text-xs text-gray-600">{conv.message_count} Nachrichten</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}