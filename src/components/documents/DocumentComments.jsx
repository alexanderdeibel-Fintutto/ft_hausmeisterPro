import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageCircle, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentComments({ documentId }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    initializeComments();
  }, [documentId]);

  const initializeComments = async () => {
    try {
      setLoading(true);
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      // In a real setup, fetch comments from a DocumentComment entity
      // For now, we'll use mock structure
      const docComments = await base44.asServiceRole.entities.DocumentComment?.filter?.({
        document_id: documentId
      }, '-created_date', 50) || [];

      setComments(docComments);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) {
      toast.error('Kommentar ist leer');
      return;
    }

    setSubmitting(true);
    try {
      // Create comment record (requires DocumentComment entity)
      const comment = await base44.asServiceRole.entities.DocumentComment?.create?.({
        document_id: documentId,
        user_id: user.id,
        user_name: user.full_name,
        user_email: user.email,
        text: newComment.trim(),
        timestamp: new Date().toISOString()
      }) || { id: Math.random().toString(), user_name: user.full_name, text: newComment.trim(), created_date: new Date().toISOString() };

      setComments([comment, ...comments]);
      setNewComment('');
      toast.success('Kommentar hinzugefügt');
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Fehler beim Hinzufügen');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5" />
          Kommentare ({comments.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Comment Input */}
        <div className="space-y-2">
          <Textarea
            placeholder="Kommentar hinzufügen..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            disabled={submitting}
            rows="3"
            className="resize-none"
          />
          <Button
            onClick={handleAddComment}
            disabled={!newComment.trim() || submitting}
            className="gap-2"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Wird gesendet...' : 'Kommentieren'}
          </Button>
        </div>

        {/* Comments List */}
        {loading ? (
          <div className="text-center text-gray-500 py-4">Lädt...</div>
        ) : comments.length === 0 ? (
          <p className="text-center text-gray-500 py-4">Keine Kommentare</p>
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {comments.map(comment => (
              <div key={comment.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-start justify-between mb-2">
                  <p className="font-medium text-gray-900">{comment.user_name || comment.created_by}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(comment.created_date || comment.timestamp).toLocaleString('de-DE')}
                  </p>
                </div>
                <p className="text-sm text-gray-700 break-words">{comment.text}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}