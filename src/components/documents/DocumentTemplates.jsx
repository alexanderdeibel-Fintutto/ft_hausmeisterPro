import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { FileText, Plus, Trash2, Copy, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentTemplates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    file_url: '',
    category: 'other'
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const user = await base44.auth.me();
      const temps = await base44.asServiceRole.entities.DocumentTemplate.filter(
        { created_by: user.email },
        '-created_date',
        50
      );
      setTemplates(temps || []);
    } catch (error) {
      console.error('Load error:', error);
      toast.error('Fehler beim Laden der Vorlagen');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTemplate = async () => {
    if (!newTemplate.name || !newTemplate.file_url) {
      toast.error('Name und Datei erforderlich');
      return;
    }

    setIsSaving(true);
    try {
      const user = await base44.auth.me();
      await base44.asServiceRole.entities.DocumentTemplate.create({
        ...newTemplate,
        created_by: user.email,
        is_public: false
      });

      toast.success('Vorlage erstellt');
      setNewTemplate({ name: '', description: '', file_url: '', category: 'other' });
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
      await base44.asServiceRole.entities.DocumentTemplate.delete(id);
      toast.success('Vorlage gelöscht');
      loadTemplates();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  const handleDuplicateTemplate = async (template) => {
    try {
      const user = await base44.auth.me();
      await base44.asServiceRole.entities.DocumentTemplate.create({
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
            <CardTitle className="text-sm">Neue Vorlage erstellen</CardTitle>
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
            <Input
              placeholder="Datei-URL"
              value={newTemplate.file_url}
              onChange={(e) => setNewTemplate({ ...newTemplate, file_url: e.target.value })}
              className="text-sm"
            />
            <select
              value={newTemplate.category}
              onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value })}
              className="text-sm border border-gray-300 rounded px-3 py-2 w-full"
            >
              <option value="contract">Vertrag</option>
              <option value="invoice">Rechnung</option>
              <option value="report">Bericht</option>
              <option value="other">Sonstiges</option>
            </select>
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
            <FileText className="w-4 h-4" />
            Meine Vorlagen ({templates.length})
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
                      <Badge className="text-xs mt-1">{template.category}</Badge>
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
                        onClick={() => window.open(template.file_url)}
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                      >
                        <Download className="w-4 h-4 text-gray-600" />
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