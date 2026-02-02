import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Copy, Star, Edit2 } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';

const categoryLabels = {
  kaution: 'Kaution',
  nebenkostenabrechnung: 'Nebenkosten',
  kuendigung: 'Kündigung',
  beschwerde: 'Beschwerde',
  mahnung: 'Mahnung'
};

export default function DocumentTemplates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'kaution',
    content: ''
  });

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const user = await base44.auth.me();
      const tmpl = await base44.entities.DocumentTemplate.filter(
        { user_id: user.id },
        '-created_date'
      );
      setTemplates(tmpl || []);
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Titel und Inhalt erforderlich');
      return;
    }

    try {
      const user = await base44.auth.me();

      if (editingId) {
        await base44.entities.DocumentTemplate.update(editingId, formData);
        toast.success('Template aktualisiert');
      } else {
        await base44.entities.DocumentTemplate.create({
          user_id: user.id,
          ...formData
        });
        toast.success('Template erstellt');
      }

      setFormData({ title: '', category: 'kaution', content: '' });
      setEditingId(null);
      setShowForm(false);
      loadTemplates();
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    }
  };

  const deleteTemplate = async (id) => {
    if (confirm('Template wirklich löschen?')) {
      try {
        await base44.entities.DocumentTemplate.delete(id);
        loadTemplates();
        toast.success('Template gelöscht');
      } catch (err) {
        toast.error('Fehler beim Löschen');
      }
    }
  };

  const copyTemplate = (template) => {
    navigator.clipboard.writeText(template.content);
    toast.success('Template kopiert!');
  };

  const toggleFavorite = async (template) => {
    try {
      await base44.entities.DocumentTemplate.update(template.id, {
        is_favorite: !template.is_favorite
      });
      loadTemplates();
    } catch (err) {
      toast.error('Fehler');
    }
  };

  if (loading) return <div>Lädt...</div>;

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Rechtliche Vorlagen</h1>
            <Button onClick={() => setShowForm(!showForm)} className="bg-indigo-600">
              <Plus className="w-4 h-4 mr-2" />
              Neue Vorlage
            </Button>
          </div>

          {showForm && (
            <Card className="mb-6">
              <CardContent className="pt-6 space-y-4">
                <Input
                  placeholder="Vorlagen-Name"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />

                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  {Object.entries(categoryLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>

                <textarea
                  placeholder="Vorlagen-Text (mit {{variablen}})"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg h-48 font-mono text-sm"
                />

                <div className="flex gap-2">
                  <Button onClick={handleSave} className="flex-1">
                    {editingId ? 'Aktualisieren' : 'Erstellen'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setEditingId(null);
                      setFormData({ title: '', category: 'kaution', content: '' });
                    }}
                    className="flex-1"
                  >
                    Abbrechen
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4">
            {templates.map(template => (
              <Card key={template.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{template.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {categoryLabels[template.category]} • {template.usage_count}x verwendet
                      </p>
                      <p className="text-sm text-gray-600 mt-2 line-clamp-2">{template.content}</p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleFavorite(template)}
                        className="p-2 text-gray-400 hover:text-yellow-500"
                      >
                        <Star className={`w-4 h-4 ${template.is_favorite ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                      </button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyTemplate(template)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingId(template.id);
                          setFormData(template);
                          setShowForm(true);
                        }}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteTemplate(template.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {templates.length === 0 && !showForm && (
            <Card className="text-center p-12">
              <p className="text-gray-500">Keine Vorlagen. Erstelle die erste!</p>
            </Card>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}