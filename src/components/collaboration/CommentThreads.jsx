import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function CommentThreads() {
  const [comments, setComments] = useState([
    { id: 1, author: 'Sarah', text: 'This needs revision', replies: 2, resolved: false },
    { id: 2, author: 'John', text: 'Already fixed', replies: 1, resolved: true }
  ]);
  const [newComment, setNewComment] = useState('');

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    setComments([...comments, {
      id: Math.max(...comments.map(c => c.id), 0) + 1,
      author: 'You',
      text: newComment,
      replies: 0,
      resolved: false
    }]);
    setNewComment('');
    toast.success('Kommentar hinzugefügt');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <MessageCircle className="w-4 h-4" />
          Comments ({comments.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {comments.map(c => (
          <div key={c.id} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-start justify-between mb-1">
              <p className="font-medium">{c.author}</p>
              {c.resolved && <Badge className="bg-green-100 text-green-800 text-xs">✓</Badge>}
            </div>
            <p className="text-gray-700">{c.text}</p>
            <p className="text-gray-500 text-xs mt-1">💬 {c.replies} replies</p>
          </div>
        ))}
        <div className="flex gap-1">
          <Input
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Kommentieren..."
            className="text-xs"
          />
          <Button onClick={handleAddComment} size="sm" className="gap-1">
            <Plus className="w-3 h-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}