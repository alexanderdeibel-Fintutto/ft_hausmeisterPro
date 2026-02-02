import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Users, Plus, Trash2, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function TeamCollaborationPanel({ caseId }) {
  const [teamMembers, setTeamMembers] = useState([]);
  const [comments, setComments] = useState([]);
  const [newEmail, setNewEmail] = useState('');
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [caseId]);

  const loadData = async () => {
    try {
      const [members, cmts] = await Promise.all([
        base44.entities.TeamMember.filter({ case_id: caseId }),
        base44.entities.CaseComment.filter({ case_id: caseId })
      ]);
      setTeamMembers(members || []);
      setComments(cmts || []);
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const addTeamMember = async () => {
    if (!newEmail.trim()) return;

    try {
      const user = await base44.auth.me();
      await base44.entities.TeamMember.create({
        case_id: caseId,
        user_email: newEmail,
        user_name: newEmail.split('@')[0],
        added_by: user.id
      });
      setNewEmail('');
      loadData();
      toast.success('Team-Mitglied hinzugefügt');
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    }
  };

  const removeMember = async (id) => {
    try {
      await base44.entities.TeamMember.delete(id);
      loadData();
      toast.success('Mitglied entfernt');
    } catch (err) {
      toast.error('Fehler');
    }
  };

  const addComment = async () => {
    if (!newComment.trim()) return;

    try {
      const user = await base44.auth.me();
      await base44.entities.CaseComment.create({
        case_id: caseId,
        user_email: user.email,
        user_name: user.full_name,
        content: newComment
      });
      setNewComment('');
      loadData();
    } catch (err) {
      toast.error('Fehler beim Kommentar');
    }
  };

  if (loading) return <div>Lädt...</div>;

  return (
    <div className="space-y-6">
      {/* Team Members */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Team ({teamMembers.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="E-Mail hinzufügen"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
            <Button onClick={addTeamMember} className="bg-indigo-600">
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-2">
            {teamMembers.map(member => (
              <div key={member.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div>
                  <p className="font-medium text-sm">{member.user_email}</p>
                  <p className="text-xs text-gray-500">{member.role}</p>
                </div>
                <button
                  onClick={() => removeMember(member.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Comments */}
      <Card>
        <CardHeader>
          <CardTitle>Kommentare ({comments.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Kommentar hinzufügen..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addComment()}
            />
            <Button onClick={addComment} className="bg-indigo-600">
              <Send className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-3 max-h-64 overflow-y-auto">
            {comments.map(comment => (
              <div key={comment.id} className="p-3 bg-gray-50 rounded">
                <p className="text-sm font-medium">{comment.user_name}</p>
                <p className="text-sm text-gray-700 mt-1">{comment.content}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}