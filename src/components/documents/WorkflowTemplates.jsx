import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Workflow, Plus, Trash2, Copy } from 'lucide-react';
import { toast } from 'sonner';

export default function WorkflowTemplates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    approvers: [],
    newApprover: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const user = await base44.auth.me();
      const temps = await base44.asServiceRole.entities.Workflow.filter(
        { created_by: user.email, workflow_type: 'approval' },
        '-created_date',
        50
      );
      setTemplates(temps || []);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddApprover = () => {
    if (!newTemplate.newApprover) {
      toast.error('Email erforderlich');
      return;
    }

    if (newTemplate.approvers.includes(newTemplate.newApprover)) {
      toast.error('Genehmiger bereits hinzugefügt');
      return;
    }

    setNewTemplate({
      ...newTemplate,
      approvers: [...newTemplate.approvers, newTemplate.newApprover],
      newApprover: ''
    });
  };

  const handleRemoveApprover = (email) => {
    setNewTemplate({
      ...newTemplate,
      approvers: newTemplate.approvers.filter(a => a !== email)
    });
  };

  const handleCreateTemplate = async () => {
    if (!newTemplate.name || newTemplate.approvers.length === 0) {
      toast.error('Name und mindestens ein Genehmiger erforderlich');
      return;
    }

    setIsSaving(true);
    try {
      const user = await base44.auth.me();
      await base44.asServiceRole.entities.Workflow.create({
        name: newTemplate.name,
        description: newTemplate.description,
        workflow_type: 'approval',
        approvers: newTemplate.approvers,
        created_by: user.email,
        is_template: true
      });

      toast.success('Vorlage erstellt');
      setNewTemplate({ name: '', description: '', approvers: [], newApprover: '' });
      setShowCreateForm(false);
      loadTemplates();
    } catch (error) {
      console.error('Create error:', error);
      toast.error('Fehler beim Erstellen');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTemplate = async (id) => {
    if (!confirm('Wirklich löschen?')) return;

    try {
      await base44.asServiceRole.entities.Workflow.delete(id);
      toast.success('Vorlage gelöscht');
      loadTemplates();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  const handleDuplicateTemplate = async (template) => {
    try {
      const user = await base44.auth.me();
      await base44.asServiceRole.entities.Workflow.create({
        ...template,
        name: `${template.name} (Kopie)`,
        created_by: user.email,
        id: undefined,
        created_date: undefined
      });

      toast.success('Vorlage dupliziert');
      loadTemplates();
    } catch (error) {
      toast.error('Fehler beim Duplizieren');
    }
  };

  if (loading) {
    return <div className="text-center py-4 text-gray-500 text-sm">Lädt...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Create Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Neue Workflow-Vorlage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              placeholder="Vorlagenname"
              value={newTemplate.name}
              onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
              className="text-sm"
            />
            <Textarea
              placeholder="Beschreibung"
              value={newTemplate.description}
              onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
              className="text-sm"
            />

            {/* Approvers */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-700">Genehmiger</label>
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="Email"
                  value={newTemplate.newApprover}
                  onChange={(e) => setNewTemplate({ ...newTemplate, newApprover: e.target.value })}
                  className="text-sm"
                />
                <Button
                  onClick={handleAddApprover}
                  size="sm"
                  variant="outline"
                  className="gap-1"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {newTemplate.approvers.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {newTemplate.approvers.map(email => (
                    <Badge key={email} variant="outline" className="text-xs gap-1">
                      {email}
                      <button
                        onClick={() => handleRemoveApprover(email)}
                        className="ml-1 text-red-600 hover:text-red-800"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button onClick={handleCreateTemplate} disabled={isSaving} className="flex-1">
                Erstellen
              </Button>
              <Button onClick={() => setShowCreateForm(false)} variant="outline" className="flex-1">
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Templates List */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Workflow className="w-4 h-4" />
            Workflow-Vorlagen ({templates.length})
          </CardTitle>
          <Button
            onClick={() => setShowCreateForm(!showCreateForm)}
            size="sm"
            className="gap-1"
          >
            <Plus className="w-4 h-4" />
            Neu
          </Button>
        </CardHeader>
        <CardContent>
          {templates.length === 0 ? (
            <p className="text-center text-gray-500 text-xs py-4">Keine Vorlagen vorhanden</p>
          ) : (
            <div className="space-y-2">
              {templates.map(template => (
                <div key={template.id} className="p-3 border border-gray-200 rounded hover:bg-gray-50">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{template.name}</p>
                      <p className="text-xs text-gray-600 truncate">{template.description}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {template.approvers?.slice(0, 3).map(approver => (
                          <Badge key={approver} variant="secondary" className="text-xs">
                            {approver.split('@')[0]}
                          </Badge>
                        ))}
                        {template.approvers?.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{template.approvers.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        onClick={() => handleDuplicateTemplate(template)}
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                      >
                        <Copy className="w-4 h-4 text-blue-600" />
                      </Button>
                      <Button
                        onClick={() => handleDeleteTemplate(template.id)}
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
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