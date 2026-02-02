import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Play } from 'lucide-react';
import { toast } from 'sonner';

export default function WorkflowBuilder() {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    trigger: 'case_created',
    actions: []
  });

  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = async () => {
    try {
      const user = await base44.auth.me();
      const wfs = await base44.entities.Workflow.filter(
        { user_id: user.id },
        '-created_date'
      );
      setWorkflows(wfs || []);
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWorkflow = async () => {
    if (!formData.name.trim()) {
      toast.error('Name erforderlich');
      return;
    }

    try {
      const user = await base44.auth.me();
      await base44.entities.Workflow.create({
        user_id: user.id,
        ...formData
      });

      setFormData({ name: '', trigger: 'case_created', actions: [] });
      setShowForm(false);
      loadWorkflows();
      toast.success('Workflow erstellt');
    } catch (err) {
      toast.error('Fehler: ' + err.message);
    }
  };

  const deleteWorkflow = async (id) => {
    if (confirm('Workflow wirklich löschen?')) {
      try {
        await base44.entities.Workflow.delete(id);
        loadWorkflows();
        toast.success('Workflow gelöscht');
      } catch (err) {
        toast.error('Fehler beim Löschen');
      }
    }
  };

  const toggleWorkflow = async (workflow) => {
    try {
      await base44.entities.Workflow.update(workflow.id, {
        is_active: !workflow.is_active
      });
      loadWorkflows();
      toast.success(workflow.is_active ? 'Deaktiviert' : 'Aktiviert');
    } catch (err) {
      toast.error('Fehler');
    }
  };

  if (loading) return <div>Lädt...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Workflow-Automatisierung</h1>
        <Button onClick={() => setShowForm(!showForm)} className="bg-indigo-600">
          <Plus className="w-4 h-4 mr-2" />
          Neuer Workflow
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <Input
              placeholder="Workflow-Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />

            <select
              value={formData.trigger}
              onChange={(e) => setFormData({ ...formData, trigger: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="case_created">Fall erstellt</option>
              <option value="case_updated">Fall aktualisiert</option>
              <option value="appointment_created">Termin erstellt</option>
              <option value="document_uploaded">Dokument hochgeladen</option>
              <option value="comment_added">Kommentar hinzugefügt</option>
            </select>

            <div className="p-3 bg-blue-50 rounded text-sm text-gray-700">
              ℹ️ Aktionen: E-Mail, Aufgabe, Benachrichtigung, Kommentar
            </div>

            <div className="flex gap-2">
              <Button onClick={handleCreateWorkflow} className="flex-1">
                Speichern
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowForm(false)}
                className="flex-1"
              >
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {workflows.map(wf => (
          <Card key={wf.id}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{wf.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Trigger: {wf.trigger} | Ausgeführt: {wf.execution_count}x
                  </p>
                  <div className="mt-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        wf.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {wf.is_active ? '✓ Aktiv' : '○ Inaktiv'}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleWorkflow(wf)}
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => deleteWorkflow(wf.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {workflows.length === 0 && !showForm && (
        <Card className="text-center p-12">
          <p className="text-gray-500">Keine Workflows. Erstelle einen für Automatisierung!</p>
        </Card>
      )}
    </div>
  );
}