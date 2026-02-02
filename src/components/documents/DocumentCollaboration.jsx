import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { MessageCircle, Send, Trash2, Edit2, Check, X } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentCollaboration({ documentId }) {
  const [collaborators, setCollaborators] = useState([]);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadCollaborationData();
    const unsubscribe = base44.entities.DocumentComment?.subscribe((event) => {
      if (event.type === 'create' && event.data.document_id === documentId) {
        setComments(prev => [event.data, ...prev]);
      } else if (event.type === 'delete') {
        setComments(prev => prev.filter(c => c.id !== event.id));
      }
    });
    return () => unsubscribe?.();
  }, [documentId]);

  const loadCollaborationData = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      const shares = await base44.asServiceRole.entities.DocumentShare.filter(
        { document_id: documentId, status: 'active' },
        '-created_date',
        50
      );

      const collabSet = new Set(shares?.map(s => s.shared_with_email) || []);
      collabSet.add(currentUser.email);
      setCollaborators(Array.from(collabSet));

      const docComments = await base44.asServiceRole.entities.DocumentComment.filter(
        { document_id: documentId },
        '-created_date',
        100
      );
      setComments(docComments || []);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !user) return;

    setIsSending(true);
    try {
      await base44.asServiceRole.entities.DocumentComment.create({
        document_id: documentId,
        user_email: user.email,
        user_name: user.full_name,
        comment_text: newComment.trim(),
        created_at: new Date().toISOString()
      });

      setNewComment('');
      toast.success('Kommentar hinzugefügt');
      loadCollaborationData();
    } catch (error) {
      console.error('Comment error:', error);
      toast.error('Fehler beim Hinzufügen des Kommentars');
    } finally {
      setIsSending(false);
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editingText.trim()) return;

    try {
      await base44.asServiceRole.entities.DocumentComment.update(commentId, {
        comment_text: editingText.trim(),
        updated_at: new Date().toISOString()
      });

      setEditingId(null);
      setEditingText('');
      toast.success('Kommentar aktualisiert');
      loadCollaborationData();
    } catch (error) {
      toast.error('Fehler beim Aktualisieren');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!confirm('Wirklich löschen?')) return;

    try {
      await base44.asServiceRole.entities.DocumentComment.delete(commentId);
      toast.success('Kommentar gelöscht');
      loadCollaborationData();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  if (loading) {
    return <div className="text-center py-4 text-gray-500 text-sm">Lädt...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Collaborators */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Mitarbeiter ({collaborators.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {collaborators.map(email => (
              <Badge key={email} variant="outline" className="text-xs">
                {email.split('@')[0]}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Comment Input */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <MessageCircle className="w-4 h-4" />
            Kommentare ({comments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Textarea
              placeholder="Kommentar hinzufügen..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="text-sm min-h-20 resize-none"
            />
            <Button
              onClick={handleAddComment}
              disabled={isSending || !newComment.trim()}
              size="sm"
              className="self-end gap-1"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>

          {/* Comments List */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {comments.length === 0 ? (
              <p className="text-center text-gray-500 text-xs py-4">Keine Kommentare</p>
            ) : (
              comments.map(comment => (
                <div key={comment.id} className="p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900">{comment.user_name || comment.user_email}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(comment.created_at).toLocaleString('de-DE')}
                      </p>
                    </div>
                    {comment.user_email === user?.email && (
                      <div className="flex gap-1">
                        {editingId !== comment.id && (
                          <Button
                            onClick={() => {
                              setEditingId(comment.id);
                              setEditingText(comment.comment_text);
                            }}
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0"
                          >
                            <Edit2 className="w-3 h-3 text-blue-600" />
                          </Button>
                        )}
                        <Button
                          onClick={() => handleDeleteComment(comment.id)}
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                        >
                          <Trash2 className="w-3 h-3 text-red-600" />
                        </Button>
                      </div>
                    )}
                  </div>

                  {editingId === comment.id ? (
                    <div className="flex gap-2">
                      <Textarea
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="text-sm min-h-16"
                      />
                      <div className="flex flex-col gap-1">
                        <Button
                          onClick={() => handleEditComment(comment.id)}
                          size="sm"
                          className="gap-1 h-8"
                        >
                          <Check className="w-3 h-3" />
                        </Button>
                        <Button
                          onClick={() => setEditingId(null)}
                          size="sm"
                          variant="outline"
                          className="gap-1 h-8"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-700 whitespace-pre-wrap">{comment.comment_text}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}