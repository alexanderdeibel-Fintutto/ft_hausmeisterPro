import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Play } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const TRIGGER_TYPES = [
  { id: 'task_created', label: 'Aufgabe erstellt', entity: 'Task' },
  { id: 'task_completed', label: 'Aufgabe abgeschlossen', entity: 'Task' },
  { id: 'task_assigned', label: 'Aufgabe zugewiesen', entity: 'Task' },
  { id: 'document_shared', label: 'Dokument geteilt', entity: 'Document' },
  { id: 'scheduled', label: 'Zeitgesteuert', entity: null }
];

const ACTION_TYPES = [
  { id: 'send_email', label: 'E-Mail senden', icon: '📧' },
  { id: 'create_task', label: 'Aufgabe erstellen', icon: '✓' },
  { id: 'update_field', label: 'Feld aktualisieren', icon: '✏️' },
  { id: 'notify_user', label: 'Benachrichtigung', icon: '🔔' },
  { id: 'webhook', label: 'Webhook aufrufen', icon: '🔗' }
];

export default function WorkflowBuilder() {
  const [workflows, setWorkflows] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [trigger, setTrigger] = useState(null);
  const [actions, setActions] = useState([]);

  const handleAddAction = () => {
    setActions([...actions, { id: Date.now(), type: '', config: {} }]);
  };

  const handleRemoveAction = (id) => {
    setActions(actions.filter(a => a.id !== id));
  };

  const handleSaveWorkflow = async () => {
    if (!name || !trigger || actions.length === 0) return;

    try {
      const workflow = {
        name,
        trigger,
        actions,
        enabled: true,
        created_at: new Date().toISOString()
      };

      await base44.functions.invoke('createWorkflow', { workflow });
      setWorkflows([...workflows, workflow]);
      setName('');
      setTrigger(null);
      setActions([]);
    } catch (error) {
      console.error('Workflow save failed:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Neuer Workflow</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Workflow Name */}
          <div>
            <label className="block text-sm font-medium mb-2">Workflow-Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z.B. 'Aufgabe zuweisen und benachrichtigen'"
            />
          </div>

          {/* Trigger Selection */}
          <div>
            <label className="block text-sm font-medium mb-3">Auslöser (Trigger)</label>
            <div className="grid grid-cols-2 gap-2">
              {TRIGGER_TYPES.map(t => (
                <button
                  key={t.id}
                  onClick={() => setTrigger(t.id)}
                  className={`p-3 rounded border-2 text-left transition ${
                    trigger === t.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="font-medium text-sm">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium">Aktionen</label>
              <Button
                size="sm"
                variant="outline"
                onClick={handleAddAction}
                disabled={!trigger}
              >
                <Plus className="w-4 h-4 mr-1" /> Aktion hinzufügen
              </Button>
            </div>

            <div className="space-y-3">
              {actions.map((action, idx) => (
                <div key={action.id} className="p-3 border rounded-lg bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Aktion {idx + 1}</span>
                    <button
                      onClick={() => handleRemoveAction(action.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <select
                    value={action.type}
                    onChange={(e) => {
                      const updated = [...actions];
                      updated[idx].type = e.target.value;
                      setActions(updated);
                    }}
                    className="w-full border rounded px-3 py-2 text-sm"
                  >
                    <option value="">Aktion wählen</option>
                    {ACTION_TYPES.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.icon} {a.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Save Button */}
          <Button
            onClick={handleSaveWorkflow}
            disabled={!name || !trigger || actions.length === 0}
            className="w-full"
          >
            <Play className="w-4 h-4 mr-2" /> Workflow erstellen
          </Button>
        </CardContent>
      </Card>

      {/* Active Workflows */}
      {workflows.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aktive Workflows ({workflows.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {workflows.map((w, idx) => (
              <div key={idx} className="p-3 border rounded flex items-center justify-between">
                <div>
                  <p className="font-medium">{w.name}</p>
                  <p className="text-xs text-gray-600">
                    {TRIGGER_TYPES.find(t => t.id === w.trigger)?.label}
                  </p>
                </div>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                  Aktiv
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}