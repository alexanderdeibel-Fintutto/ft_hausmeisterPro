import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { FolderOpen, Plus, Trash2, Edit2, Save, X } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentWorkspace() {
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newWorkspace, setNewWorkspace] = useState({
    name: '',
    description: '',
    color: 'blue'
  });
  const [isSaving, setIsSaving] = useState(false);
  const [user, setUser] = useState(null);

  const COLORS = ['blue', 'green', 'purple', 'pink', 'orange'];

  useEffect(() => {
    loadWorkspaces();
  }, []);

  const loadWorkspaces = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      const spaces = await base44.asServiceRole.entities.Workflow.filter(
        { created_by: currentUser.email, workflow_type: 'workspace' },
        '-created_date',
        50
      );

      setWorkspaces(spaces || []);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWorkspace = async () => {
    if (!newWorkspace.name.trim()) {
      toast.error('Name erforderlich');
      return;
    }

    setIsSaving(true);
    try {
      const workspace = await base44.asServiceRole.entities.Workflow.create({
        name: newWorkspace.name,
        description: newWorkspace.description,
        workflow_type: 'workspace',
        color: newWorkspace.color,
        created_by: user?.email,
        document_count: 0,
        members: [user?.email]
      });

      setWorkspaces([workspace, ...workspaces]);
      setNewWorkspace({ name: '', description: '', color: 'blue' });
      setShowCreate(false);
      toast.success('Arbeitsbereich erstellt');
    } catch (error) {
      toast.error('Fehler beim Erstellen');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteWorkspace = async (id) => {
    if (!confirm('Arbeitsbereich wirklich löschen?')) return;

    try {
      await base44.asServiceRole.entities.Workflow.delete(id);
      setWorkspaces(workspaces.filter(w => w.id !== id));
      toast.success('Arbeitsbereich gelöscht');
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  const getColorClass = (color) => {
    const colors = {
      blue: 'bg-blue-100 border-blue-300 text-blue-900',
      green: 'bg-green-100 border-green-300 text-green-900',
      purple: 'bg-purple-100 border-purple-300 text-purple-900',
      pink: 'bg-pink-100 border-pink-300 text-pink-900',
      orange: 'bg-orange-100 border-orange-300 text-orange-900'
    };
    return colors[color] || colors.blue;
  };

  if (loading) {
    return <div className="text-center py-4 text-gray-500 text-sm">Lädt...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Create Form */}
      {showCreate && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Neuer Arbeitsbereich</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              placeholder="Name"
              value={newWorkspace.name}
              onChange={(e) => setNewWorkspace({ ...newWorkspace, name: e.target.value })}
              className="text-sm"
            />
            <Textarea
              placeholder="Beschreibung"
              value={newWorkspace.description}
              onChange={(e) => setNewWorkspace({ ...newWorkspace, description: e.target.value })}
              className="text-sm"
            />

            <div className="flex gap-1">
              {COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => setNewWorkspace({ ...newWorkspace, color })}
                  className={`w-8 h-8 rounded border-2 ${
                    newWorkspace.color === color ? 'border-gray-900' : 'border-gray-300'
                  } ${getColorClass(color).split(' ')[0]}`}
                />
              ))}
            </div>

            <div className="flex gap-2">
              <Button onClick={handleCreateWorkspace} disabled={isSaving} className="flex-1">
                Erstellen
              </Button>
              <Button onClick={() => setShowCreate(false)} variant="outline" className="flex-1">
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Workspaces List */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <FolderOpen className="w-4 h-4" />
            Arbeitsbereiche ({workspaces.length})
          </CardTitle>
          <Button
            onClick={() => setShowCreate(!showCreate)}
            size="sm"
            className="gap-1"
          >
            <Plus className="w-4 h-4" />
            Neu
          </Button>
        </CardHeader>
        <CardContent>
          {workspaces.length === 0 ? (
            <p className="text-center text-gray-500 text-xs py-4">Keine Arbeitsbereiche</p>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {workspaces.map(workspace => (
                <div
                  key={workspace.id}
                  className={`p-4 rounded border-2 ${getColorClass(workspace.color)}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold">{workspace.name}</p>
                      <p className="text-xs opacity-75">{workspace.description}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {workspace.document_count || 0} Dokumente
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {workspace.members?.length || 1} Mitglieder
                        </Badge>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleDeleteWorkspace(workspace.id)}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}