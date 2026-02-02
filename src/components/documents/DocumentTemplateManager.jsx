import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { FileText, Plus, Download, Copy, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentTemplateManager({ document }) {
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newTemplate, setNewTemplate] = useState({ name: '', category: 'general' });

  const TEMPLATE_CATEGORIES = ['general', 'contract', 'report', 'invoice', 'letter', 'proposal'];

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setIsLoading(true);
      const temps = await base44.asServiceRole.entities.DocumentTemplate.filter(
        { category: 'general' },
        '-created_date',
        20
      );
      setTemplates(temps || []);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateFromTemplate = async (template) => {
    try {
      const user = await base44.auth.me();
      
      const newDoc = await base44.asServiceRole.entities.Document.create({
        org_id: document?.org_id,
        title: `${template.name} - ${new Date().toLocaleDateString('de-DE')}`,
        description: template.description,
        file_url: template.file_url,
        file_name: `${template.name}.docx`,
        mime_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        document_type: template.category,
        uploaded_by: user?.email,
        uploaded_by_name: user?.full_name,
        visibility: 'private'
      });

      toast.success('Dokument aus Template erstellt');
    } catch (error) {
      console.error('Create error:', error);
      toast.error('Fehler beim Erstellen');
    }
  };

  const handleSaveCurrentAsTemplate = async () => {
    if (!newTemplate.name.trim()) {
      toast.error('Template-Name erforderlich');
      return;
    }

    try {
      const user = await base44.auth.me();
      
      await base44.asServiceRole.entities.DocumentTemplate.create({
        name: newTemplate.name,
        category: newTemplate.category,
        description: document.description,
        file_url: document.file_url,
        file_name: document.file_name,
        created_by: user?.email,
        is_public: false
      });

      setNewTemplate({ name: '', category: 'general' });
      setShowCreate(false);
      toast.success('Template gespeichert');
      loadTemplates();
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Fehler beim Speichern');
    }
  };

  if (isLoading) {
    return <div className="text-xs text-gray-500 text-center py-4">Lädt...</div>;
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Templates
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
      <CardContent className="space-y-4">
        {/* Save Current as Template */}
        {showCreate && (
          <div className="space-y-2 p-3 bg-gray-50 rounded border-2 border-gray-200">
            <Input
              placeholder="Template-Name"
              value={newTemplate.name}
              onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
              className="text-sm"
            />
            <select
              value={newTemplate.category}
              onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value })}
              className="w-full text-sm border rounded p-2"
            >
              {TEMPLATE_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <Button onClick={handleSaveCurrentAsTemplate} className="flex-1">
                Speichern
              </Button>
              <Button onClick={() => setShowCreate(false)} variant="outline" className="flex-1">
                Abbrechen
              </Button>
            </div>
          </div>
        )}

        {/* Templates List */}
        {templates.length > 0 ? (
          <div className="space-y-2">
            {templates.map(template => (
              <div key={template.id} className="p-3 border border-gray-200 rounded">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-gray-900">{template.name}</p>
                    <Badge variant="secondary" className="text-xs mt-1">
                      {template.category}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    onClick={() => handleCreateFromTemplate(template)}
                    size="sm"
                    variant="outline"
                    className="flex-1 gap-1 text-xs"
                  >
                    <Copy className="w-3 h-3" />
                    Nutzen
                  </Button>
                  <Button
                    onClick={() => window.open(template.file_url, '_blank')}
                    size="sm"
                    variant="outline"
                    className="flex-1 gap-1 text-xs"
                  >
                    <Download className="w-3 h-3" />
                    DL
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-xs py-3">Keine Templates vorhanden</p>
        )}
      </CardContent>
    </Card>
  );
}