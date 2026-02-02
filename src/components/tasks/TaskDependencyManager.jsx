import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link2, X, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function TaskDependencyManager({ taskId, orgId, buildingId, onUpdate }) {
  const [task, setTask] = useState(null);
  const [availableTasks, setAvailableTasks] = useState([]);
  const [dependentTasks, setDependentTasks] = useState([]);
  const [selectedDependencyId, setSelectedDependencyId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [taskId]);

  async function loadData() {
    setLoading(true);
    try {
      const [currentTask, allTasks] = await Promise.all([
        base44.entities.Task.get(taskId),
        base44.entities.Task.filter({ building_id: buildingId })
      ]);

      setTask(currentTask);

      // Filter available tasks (not self, not completed, not already dependencies)
      const available = allTasks.filter(t => 
        t.id !== taskId && 
        t.status !== 'completed' &&
        !currentTask.dependency_ids?.includes(t.id)
      );
      setAvailableTasks(available);

      // Find tasks that depend on this task
      const dependent = allTasks.filter(t =>
        t.dependency_ids?.includes(taskId)
      );
      setDependentTasks(dependent);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Fehler beim Laden der Daten');
    } finally {
      setLoading(false);
    }
  }

  async function addDependency() {
    if (!selectedDependencyId) {
      toast.error('Bitte wählen Sie einen Task aus');
      return;
    }

    try {
      const newDependencies = [...(task.dependency_ids || []), selectedDependencyId];
      await base44.entities.Task.update(taskId, {
        dependency_ids: newDependencies
      });

      toast.success('Abhängigkeit hinzugefügt');
      setSelectedDependencyId('');
      await loadData();
      onUpdate?.();
    } catch (error) {
      console.error('Error adding dependency:', error);
      toast.error('Fehler beim Hinzufügen der Abhängigkeit');
    }
  }

  async function removeDependency(depId) {
    try {
      const newDependencies = (task.dependency_ids || []).filter(id => id !== depId);
      await base44.entities.Task.update(taskId, {
        dependency_ids: newDependencies
      });

      toast.success('Abhängigkeit entfernt');
      await loadData();
      onUpdate?.();
    } catch (error) {
      console.error('Error removing dependency:', error);
      toast.error('Fehler beim Entfernen der Abhängigkeit');
    }
  }

  const canStart = !task?.dependency_ids?.length || 
                   task.dependency_ids.every(depId => 
                     availableTasks.some(t => t.id === depId && t.status === 'completed')
                   );

  if (loading) return <div className="text-center py-4 text-gray-500">Laden...</div>;

  return (
    <Card className="p-4 space-y-4">
      <div>
        <h3 className="font-semibold flex items-center gap-2 mb-3">
          <Link2 className="w-4 h-4" />
          Task-Abhängigkeiten
        </h3>

        {!canStart && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-3 flex items-start gap-2 text-sm">
            <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-yellow-800 font-medium">Task ist blockiert</p>
              <p className="text-yellow-700 text-xs mt-1">
                Dieser Task kann nicht gestartet werden, solange abhängige Tasks nicht abgeschlossen sind.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-2 mb-4">
          {task?.dependency_ids?.length > 0 ? (
            task.dependency_ids.map(depId => {
              const depTask = availableTasks.find(t => t.id === depId);
              return depTask ? (
                <div
                  key={depId}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded-lg border"
                >
                  <div>
                    <p className="text-sm font-medium">{depTask.title}</p>
                    <p className="text-xs text-gray-600">
                      Status: <span className="font-semibold">{depTask.status}</span>
                    </p>
                  </div>
                  <Button
                    onClick={() => removeDependency(depId)}
                    variant="ghost"
                    size="sm"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : null;
            })
          ) : (
            <p className="text-sm text-gray-500">Keine Abhängigkeiten</p>
          )}
        </div>

        {dependentTasks.length > 0 && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
            <p className="font-medium text-blue-900 mb-2">
              Tasks die von diesem abhängen:
            </p>
            <ul className="space-y-1">
              {dependentTasks.map(dt => (
                <li key={dt.id} className="text-blue-800 text-xs">
                  • {dt.title}
                </li>
              ))}
            </ul>
          </div>
        )}

        {availableTasks.length > 0 && (
          <div className="flex gap-2">
            <select
              value={selectedDependencyId}
              onChange={(e) => setSelectedDependencyId(e.target.value)}
              className="flex-1 px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">Abhängigen Task auswählen...</option>
              {availableTasks.map(t => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.status})
                </option>
              ))}
            </select>
            <Button onClick={addDependency} size="sm" className="bg-blue-600 hover:bg-blue-700">
              Hinzufügen
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}