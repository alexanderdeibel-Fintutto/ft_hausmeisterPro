import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function SubtaskManager({ taskId }) {
  const [newSubtask, setNewSubtask] = useState('');
  const queryClient = useQueryClient();

  const { data: subtasks = [] } = useQuery({
    queryKey: ['subtasks', taskId],
    queryFn: () => base44.entities.Subtask.filter({ task_id: taskId }, 'order', 100)
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Subtask.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subtasks', taskId] });
      setNewSubtask('');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Subtask.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['subtasks', taskId] })
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Subtask.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['subtasks', taskId] })
  });

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    createMutation.mutate({
      task_id: taskId,
      title: newSubtask,
      order: subtasks.length
    });
  };

  const toggleCompleted = (subtask) => {
    updateMutation.mutate({
      id: subtask.id,
      data: { completed: !subtask.completed }
    });
  };

  const moveUp = (index) => {
    if (index === 0) return;
    updateMutation.mutate({
      id: subtasks[index].id,
      data: { order: index - 1 }
    });
    updateMutation.mutate({
      id: subtasks[index - 1].id,
      data: { order: index }
    });
  };

  const moveDown = (index) => {
    if (index === subtasks.length - 1) return;
    updateMutation.mutate({
      id: subtasks[index].id,
      data: { order: index + 1 }
    });
    updateMutation.mutate({
      id: subtasks[index + 1].id,
      data: { order: index }
    });
  };

  const completedCount = subtasks.filter(s => s.completed).length;

  return (
    <div className="space-y-4">
      {subtasks.length > 0 && (
        <div className="text-sm font-medium text-gray-600">
          {completedCount} von {subtasks.length} abgeschlossen
        </div>
      )}

      <div className="space-y-2">
        {subtasks.map((subtask, index) => (
          <div key={subtask.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
            <Checkbox
              checked={subtask.completed}
              onCheckedChange={() => toggleCompleted(subtask)}
            />
            <span className={subtask.completed ? 'line-through text-gray-400' : 'text-gray-700'}>
              {subtask.title}
            </span>
            <div className="ml-auto flex gap-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => moveUp(index)}
                disabled={index === 0}
              >
                <ChevronUp className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => moveDown(index)}
                disabled={index === subtasks.length - 1}
              >
                <ChevronDown className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => deleteMutation.mutate(subtask.id)}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Neue Subtask hinzufügen..."
          value={newSubtask}
          onChange={(e) => setNewSubtask(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAddSubtask()}
        />
        <Button onClick={handleAddSubtask} size="sm">
          <Plus className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}