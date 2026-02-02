import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BookOpen, Plus, Trash2, FileText, Eye, X } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import DocumentCommentSection from './DocumentCommentSection';
import ShareModal from './ShareModal';

export default function TeamDocuments({ teamId }) {
  const [showForm, setShowForm] = useState(false);
  const [viewingDoc, setViewingDoc] = useState(null);
  const [newDoc, setNewDoc] = useState({ title: '', content: '', category: 'other' });
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => {});
  }, []);

  const { data: documents = [] } = useQuery({
    queryKey: ['teamDocuments', teamId],
    queryFn: () => base44.entities.TeamDocument.filter({ team_id: teamId }, '-created_date', 100)
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TeamDocument.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamDocuments', teamId] });
      setNewDoc({ title: '', content: '', category: 'other' });
      setShowForm(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TeamDocument.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teamDocuments', teamId] })
  });

  const handleCreate = () => {
    if (!newDoc.title.trim() || !newDoc.content.trim() || !user) return;
    createMutation.mutate({
      team_id: teamId,
      ...newDoc,
      author_email: user.email
    });
  };

  const categoryLabels = {
    process: '📋 Prozess',
    guideline: '📖 Richtlinie',
    template: '📝 Vorlage',
    other: '📄 Sonstiges'
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600" />
          Wissensdatenbank ({documents.length})
        </h3>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <Input
              placeholder="Dokumenttitel"
              value={newDoc.title}
              onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
            />
            <Select value={newDoc.category} onValueChange={(v) => setNewDoc({ ...newDoc, category: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(categoryLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Textarea
              placeholder="Dokumentinhalt"
              value={newDoc.content}
              onChange={(e) => setNewDoc({ ...newDoc, content: e.target.value })}
              className="min-h-32"
            />
            <div className="flex gap-2">
              <Button onClick={handleCreate} className="bg-green-600 hover:bg-green-700">
                Erstellen
              </Button>
              <Button onClick={() => setShowForm(false)} variant="outline">
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {viewingDoc && (
        <div className="space-y-3">
          <Card className="bg-blue-50">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>{viewingDoc.title}</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">{categoryLabels[viewingDoc.category]}</p>
                </div>
                <div className="flex items-center gap-2">
                  <ShareModal entityType="document" entityId={viewingDoc.id} currentTeamId={teamId} />
                  <Button size="sm" variant="ghost" onClick={() => setViewingDoc(null)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none bg-white p-4 rounded">
                <p className="whitespace-pre-wrap">{viewingDoc.content}</p>
              </div>
            </CardContent>
          </Card>
          <DocumentCommentSection documentId={viewingDoc.id} />
        </div>
      )}

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {documents.map(doc => (
          <div key={doc.id} className="p-3 bg-gray-50 rounded-lg border flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <h4 className="font-medium text-gray-900">{doc.title}</h4>
              </div>
              <p className="text-xs text-gray-500 mt-1">{categoryLabels[doc.category]}</p>
            </div>
            <div className="flex gap-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setViewingDoc(doc)}
              >
                <Eye className="w-4 h-4" />
              </Button>
              <ShareModal entityType="document" entityId={doc.id} currentTeamId={teamId} />
              <Button
                size="sm"
                variant="ghost"
                onClick={() => deleteMutation.mutate(doc.id)}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}