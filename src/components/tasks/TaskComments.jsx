import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageCircle, Send, Trash2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import { useWorkflowTrigger } from '@/components/hooks/useWorkflowTrigger';

export default function TaskComments({ taskId }) {
  const [newComment, setNewComment] = useState('');
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();
  const { triggerOnComment } = useWorkflowTrigger();

  React.useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => {});
  }, []);

  const { data: comments = [] } = useQuery({
    queryKey: ['taskComments', taskId],
    queryFn: () => base44.entities.TaskComment.filter({ task_id: taskId }, '-created_date', 100)
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const comment = await base44.entities.TaskComment.create(data);
      
      // Workflow-Trigger für Kommentare
      await triggerOnComment(taskId, comment);
      
      // Erwähnungs-Benachrichtigungen auslösen
      if (data.content.includes('@')) {
        try {
          await base44.functions.invoke('handleMentionNotification', {
            commentId: comment.id,
            content: data.content,
            authorEmail: user?.email,
            entityType: 'Task',
            entityId: taskId
          });
        } catch (error) {
          console.error('Failed to send mention notifications:', error);
        }
      }
      return comment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['taskComments', taskId] });
      setNewComment('');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TaskComment.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['taskComments', taskId] })
  });

  const handleAddComment = () => {
    if (!newComment.trim() || !user) return;
    createMutation.mutate({
      task_id: taskId,
      author_email: user.email,
      content: newComment
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <MessageCircle className="w-5 h-5 text-blue-600" />
        <h3 className="font-semibold text-gray-900">Kommentare ({comments.length})</h3>
      </div>

      <div className="space-y-3">
        {comments.map(comment => (
          <div key={comment.id} className="p-3 bg-gray-50 rounded border">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="font-medium text-sm text-gray-900">{comment.author_email}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {formatDistanceToNow(new Date(comment.created_date), { locale: de, addSuffix: true })}
                </p>
              </div>
              {user?.email === comment.author_email && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => deleteMutation.mutate(comment.id)}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              )}
            </div>
            <p className="text-sm text-gray-700 mt-2">{comment.content}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2 p-3 bg-blue-50 rounded border border-blue-200">
        <Textarea
          placeholder="Kommentar hinzufügen... (Verwenden Sie @ um Benutzer zu erwähnen, z.B. @user@example.com)"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="min-h-20"
        />
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-600">💡 Tipp: Verwenden Sie @ um Teammitglieder zu erwähnen</p>
          <Button 
            onClick={handleAddComment} 
            className="ml-auto"
            disabled={!newComment.trim() || !user}
          >
            <Send className="w-4 h-4 mr-2" />
            Kommentar posten
          </Button>
        </div>
      </div>
    </div>
  );
}