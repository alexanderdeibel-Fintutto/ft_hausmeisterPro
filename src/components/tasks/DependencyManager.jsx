import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, Link as LinkIcon } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function DependencyManager({ taskId, orgId }) {
  const [selectedTask, setSelectedTask] = useState('');
  const [dependencyType, setDependencyType] = useState('depends_on');
  const queryClient = useQueryClient();

  const { data: dependencies = [] } = useQuery({
    queryKey: ['dependencies', taskId],
    queryFn: () => base44.entities.TaskDependency.filter(
      { task_id: taskId },
      '-created_date',
      100
    )
  });

  const { data: availableTasks = [] } = useQuery({
    queryKey: ['availableTasks', orgId],
    queryFn: async () => {
      // In real app: filter by orgId, exclude current task
      const allTasks = await base44.entities.Task.list();
      return allTasks.filter(t => t.id !== taskId);
    }
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TaskDependency.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dependencies', taskId] });
      setSelectedTask('');
      setDependencyType('depends_on');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TaskDependency.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['dependencies', taskId] })
  });

  const handleAddDependency = () => {
    if (!selectedTask) return;
    createMutation.mutate({
      task_id: taskId,
      depends_on_task_id: selectedTask,
      dependency_type: dependencyType
    });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {dependencies.map(dep => {
          const dependentTask = availableTasks.find(t => t.id === dep.depends_on_task_id);
          return (
            <div key={dep.id} className="flex items-center justify-between p-3 bg-blue-50 rounded border border-blue-200">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <LinkIcon className="w-4 h-4 text-blue-600" />
                  <span className="text-xs text-gray-600">
                    {dep.dependency_type === 'depends_on' ? 'Abhängig von:' : 'Blockiert:'}
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {dependentTask?.title || 'Unbekannte Task'}
                </span>
                {dependentTask && (
                  <div className="mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      dependentTask.status === 'done' ? 'bg-green-100 text-green-700' :
                      dependentTask.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {dependentTask.status === 'done' ? '✓ Abgeschlossen' : 
                       dependentTask.status === 'in_progress' ? '⚙ In Bearbeitung' : 
                       '○ Offen'}
                    </span>
                  </div>
                )}
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => deleteMutation.mutate(dep.id)}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          );
        })}
      </div>

      <div className="space-y-2 p-3 bg-gray-50 rounded">
        <label className="text-sm font-medium">Abhängigkeit hinzufügen</label>
        <Select value={dependencyType} onValueChange={setDependencyType}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="depends_on">Abhängig von</SelectItem>
            <SelectItem value="blocks">Blockiert</SelectItem>
          </SelectContent>
        </Select>
        <Select value={selectedTask} onValueChange={setSelectedTask}>
          <SelectTrigger>
            <SelectValue placeholder="Task auswählen..." />
          </SelectTrigger>
          <SelectContent>
            {availableTasks.map(task => (
              <SelectItem key={task.id} value={task.id}>
                {task.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={handleAddDependency} className="w-full">
          Abhängigkeit hinzufügen
        </Button>
      </div>
    </div>
  );
}