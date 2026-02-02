import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export default function DocumentCommentSection({ documentId }) {
  const [newComment, setNewComment] = useState('');
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => {});
  }, []);

  const { data: comments = [] } = useQuery({
    queryKey: ['documentComments', documentId],
    queryFn: () => base44.entities.DocumentComment.filter({ document_id: documentId })
  });

  const createComment = useMutation({
    mutationFn: (content) =>
      base44.entities.DocumentComment.create({
        document_id: documentId,
        author_email: user.email,
        content
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentComments', documentId] });
      setNewComment('');
    }
  });

  const deleteComment = useMutation({
    mutationFn: (commentId) => base44.entities.DocumentComment.delete(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentComments', documentId] });
    }
  });

  const handleAddComment = () => {
    if (newComment.trim()) {
      createComment.mutate(newComment);
    }
  };

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageSquare className="w-4 h-4" />
          Kommentare ({comments.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {user && (
          <div className="space-y-2">
            <Textarea
              placeholder="Kommentar hinzufügen..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="h-20"
            />
            <Button
              onClick={handleAddComment}
              disabled={!newComment.trim() || createComment.isPending}
              size="sm"
            >
              {createComment.isPending ? 'Wird hinzugefügt...' : 'Kommentar hinzufügen'}
            </Button>
          </div>
        )}

        <div className="space-y-3">
          {comments.length > 0 ? (
            comments.map(comment => (
              <div key={comment.id} className="p-3 bg-gray-50 rounded-lg border">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{comment.author_email}</p>
                    <p className="text-sm text-gray-600 mt-1">{comment.content}</p>
                  </div>
                  {user?.email === comment.author_email && (
                    <button
                      onClick={() => deleteComment.mutate(comment.id)}
                      className="text-xs text-red-500 hover:text-red-700"
                    >
                      Löschen
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">Noch keine Kommentare</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}