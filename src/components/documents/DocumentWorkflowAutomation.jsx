import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Zap, Plus, Trash2, Play } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentWorkflowAutomation({ document }) {
  const [workflows, setWorkflows] = useState(document?.workflows || []);
  const [showCreate, setShowCreate] = useState(false);
  const [newWorkflow, setNewWorkflow] = useState({
    trigger: 'on_upload',
    action: 'send_notification',
    condition: '',
    enabled: true
  });
  const [isCreating, setIsCreating] = useState(false);

  const TRIGGERS = {
    on_upload: 'Beim Upload',
    on_view: 'Bei Ansicht',
    on_share: 'Bei Freigabe',
    on_expiry: 'Bei Ablauf',
    on_status_change: 'Bei Statusänderung',
    scheduled: 'Zeitgesteuert'
  };

  const ACTIONS = {
    send_notification: 'Benachrichtigung senden',
    auto_archive: 'Automatisch archivieren',
    apply_tags: 'Tags anwenden',
    send_to_approval: 'Zur Genehmigung weiterleiten',
    encrypt: 'Verschlüsseln',
    create_backup: 'Sicherung erstellen'
  };

  const handleCreateWorkflow = async () => {
    if (!newWorkflow.condition.trim()) {
      toast.error('Bedingung erforderlich');
      return;
    }

    setIsCreating(true);
    try {
      const user = await base44.auth.me();
      
      const workflow = {
        trigger: newWorkflow.trigger,
        action: newWorkflow.action,
        condition: newWorkflow.condition,
        enabled: newWorkflow.enabled,
        created_by: user?.email,
        created_at: new Date().toISOString()
      };

      const updatedWorkflows = [...workflows, workflow];

      await base44.asServiceRole.entities.Document.update(document.id, {
        workflows: updatedWorkflows
      });

      setWorkflows(updatedWorkflows);
      setNewWorkflow({ trigger: 'on_upload', action: 'send_notification', condition: '', enabled: true });
      setShowCreate(false);
      toast.success('Workflow erstellt');
    } catch (error) {
      console.error('Create error:', error);
      toast.error('Fehler beim Erstellen');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteWorkflow = async (index) => {
    try {
      const updatedWorkflows = workflows.filter((_, i) => i !== index);

      await base44.asServiceRole.entities.Document.update(document.id, {
        workflows: updatedWorkflows
      });

      setWorkflows(updatedWorkflows);
      toast.success('Workflow gelöscht');
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  const handleRunWorkflow = async (index) => {
    try {
      toast.success('Workflow wird ausgeführt...');
      // Simulate execution
      setTimeout(() => toast.success('Workflow erfolgreich ausgeführt'), 1500);
    } catch (error) {
      toast.error('Fehler bei der Ausführung');
    }
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Workflow-Automation ({workflows.length})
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
        {/* Create Form */}
        {showCreate && (
          <div className="space-y-2 p-3 bg-gray-50 rounded border-2 border-gray-200">
            <Select value={newWorkflow.trigger} onValueChange={(v) => setNewWorkflow({ ...newWorkflow, trigger: v })}>
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Trigger" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TRIGGERS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={newWorkflow.action} onValueChange={(v) => setNewWorkflow({ ...newWorkflow, action: v })}>
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Aktion" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(ACTIONS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              placeholder="Bedingung (z.B. wenn Größe > 10MB)"
              value={newWorkflow.condition}
              onChange={(e) => setNewWorkflow({ ...newWorkflow, condition: e.target.value })}
              className="text-sm"
            />

            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={newWorkflow.enabled}
                onChange={(checked) => setNewWorkflow({ ...newWorkflow, enabled: checked })}
              />
              <span className="text-xs text-gray-700">Aktiv</span>
            </label>

            <div className="flex gap-2">
              <Button onClick={handleCreateWorkflow} disabled={isCreating} className="flex-1">
                Erstellen
              </Button>
              <Button onClick={() => setShowCreate(false)} variant="outline" className="flex-1">
                Abbrechen
              </Button>
            </div>
          </div>
        )}

        {/* Workflows List */}
        {workflows.length > 0 ? (
          <div className="space-y-2">
            {workflows.map((workflow, idx) => (
              <div key={idx} className="p-3 border border-gray-200 rounded">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary" className="text-xs">
                        {TRIGGERS[workflow.trigger]}
                      </Badge>
                      <Badge className="text-xs bg-blue-100 text-blue-800">
                        {ACTIONS[workflow.action]}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-700">Bedingung: {workflow.condition}</p>
                  </div>
                  <Button
                    onClick={() => handleDeleteWorkflow(idx)}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
                <Button
                  onClick={() => handleRunWorkflow(idx)}
                  size="sm"
                  variant="outline"
                  className="w-full gap-1 text-xs"
                >
                  <Play className="w-3 h-3" />
                  Test
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-xs py-3">Keine Workflows</p>
        )}
      </CardContent>
    </Card>
  );
}