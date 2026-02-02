import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Send, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentCollaborationPanel({ document }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [user, setUser] = useState(null);
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
    loadComments();
  }, [document?.id]);

  const loadComments = async () => {
    try {
      const docs = await base44.asServiceRole.entities.DocumentComment.filter(
        { document_id: document?.id },
        '-created_date',
        50
      );
      setComments(docs || []);
    } catch (error) {
      console.error('Load error:', error);
    }
  };

  const handlePostComment = async () => {
    if (!newComment.trim()) {
      toast.error('Kommentar erforderlich');
      return;
    }

    setIsPosting(true);
    try {
      await base44.asServiceRole.entities.DocumentComment.create({
        document_id: document?.id,
        author_email: user?.email,
        author_name: user?.full_name,
        comment_text: newComment,
        created_at: new Date().toISOString(),
        mentions: [],
        reactions: {}
      });

      setNewComment('');
      toast.success('Kommentar hinzugefügt');
      loadComments();
    } catch (error) {
      console.error('Post error:', error);
      toast.error('Fehler beim Posten');
    } finally {
      setIsPosting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await base44.asServiceRole.entities.DocumentComment.delete(commentId);
      toast.success('Kommentar gelöscht');
      loadComments();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <MessageCircle className="w-4 h-4" />
          Zusammenarbeit ({comments.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Comments List */}
        {comments.length > 0 ? (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {comments.map(comment => (
              <div key={comment.id} className="p-3 bg-gray-50 rounded border border-gray-200">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="text-xs font-bold text-gray-900">{comment.author_name}</p>
                    <p className="text-xs text-gray-500">{new Date(comment.created_at).toLocaleString('de-DE')}</p>
                  </div>
                  {comment.author_email === user?.email && (
                    <Button
                      onClick={() => handleDeleteComment(comment.id)}
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                    >
                      <Trash2 className="w-3 h-3 text-red-600" />
                    </Button>
                  )}
                </div>
                <p className="text-xs text-gray-800">{comment.comment_text}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-xs py-3">Keine Kommentare</p>
        )}

        {/* New Comment */}
        <div className="space-y-2 p-3 bg-blue-50 rounded border border-blue-200">
          <Textarea
            placeholder="Kommentar hinzufügen..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="text-sm h-20"
          />
          <Button
            onClick={handlePostComment}
            disabled={isPosting}
            className="w-full gap-1"
          >
            <Send className="w-4 h-4" />
            Posten
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}