import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit2, Trash2, AlertCircle, Repeat, Link as LinkIcon } from 'lucide-react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import TaskProgressBar from './TaskProgressBar';
import { toast } from 'sonner';

export default function KanbanBoard({ tasks, onEdit, onDelete }) {
  const queryClient = useQueryClient();

  const { data: dependencies = [] } = useQuery({
    queryKey: ['dependencies'],
    queryFn: () => base44.entities.TaskDependency.list()
  });

  const { data: recurring = [] } = useQuery({
    queryKey: ['recurringTasks'],
    queryFn: () => base44.entities.RecurringTask.list()
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.Task.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] })
  });

  // Prüfe ob Task blockiert ist
  const isTaskBlocked = (taskId) => {
    const taskDeps = dependencies.filter(d => d.task_id === taskId && d.dependency_type === 'depends_on');
    if (taskDeps.length === 0) return false;
    
    // Prüfe ob alle abhängigen Tasks abgeschlossen sind
    return taskDeps.some(dep => {
      const dependentTask = tasks.find(t => t.id === dep.depends_on_task_id);
      return dependentTask && dependentTask.status !== 'done';
    });
  };

  const getBlockingTasks = (taskId) => {
    const taskDeps = dependencies.filter(d => d.task_id === taskId && d.dependency_type === 'depends_on');
    return taskDeps
      .map(dep => tasks.find(t => t.id === dep.depends_on_task_id))
      .filter(t => t && t.status !== 'done');
  };

  const statusConfig = {
    todo: { label: 'Zu erledigen', color: 'bg-yellow-50', border: 'border-yellow-200', icon: '📋' },
    in_progress: { label: 'In Bearbeitung', color: 'bg-blue-50', border: 'border-blue-200', icon: '⚙️' },
    done: { label: 'Abgeschlossen', color: 'bg-green-50', border: 'border-green-200', icon: '✅' }
  };

  const getTasksByStatus = (status) => tasks.filter(t => t.status === status);

  const handleDragStart = (e, task, fromStatus) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('task', JSON.stringify({ ...task, fromStatus }));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, toStatus) => {
    e.preventDefault();
    const taskData = JSON.parse(e.dataTransfer.getData('task'));
    if (taskData.fromStatus !== toStatus) {
      // Prüfe ob Task blockiert ist und in "in_progress" oder "done" verschoben werden soll
      if ((toStatus === 'in_progress' || toStatus === 'done') && isTaskBlocked(taskData.id)) {
        const blockingTasks = getBlockingTasks(taskData.id);
        toast.error(`Task ist blockiert! Folgende Tasks müssen zuerst abgeschlossen werden: ${blockingTasks.map(t => t.title).join(', ')}`);
        return;
      }
      updateMutation.mutate({ id: taskData.id, status: toStatus });
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {Object.entries(statusConfig).map(([status, config]) => (
        <div key={status}>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">{config.icon}</span>
            <h3 className="font-semibold text-gray-900">{config.label}</h3>
            <span className="ml-auto bg-gray-200 text-gray-700 text-xs font-bold px-2 py-1 rounded">
              {getTasksByStatus(status).length}
            </span>
          </div>

          <div
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, status)}
            className={`min-h-96 p-4 rounded-lg border-2 border-dashed ${config.color} ${config.border} space-y-3`}
          >
            {getTasksByStatus(status).map(task => {
              const blocked = isTaskBlocked(task.id);
              const isRecurring = recurring.some(r => r.task_id === task.id && r.active);
              const hasDependencies = dependencies.some(d => d.task_id === task.id);
              
              return (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task, status)}
                  className={`p-4 bg-white rounded-lg border shadow-sm hover:shadow-md transition-shadow cursor-move hover:border-gray-300 ${
                    blocked ? 'border-red-300 bg-red-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="font-medium text-gray-900 text-sm flex-1">{task.title}</h4>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onEdit(task)}
                      >
                        <Edit2 className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDelete(task.id)}
                      >
                        <Trash2 className="w-3 h-3 text-red-500" />
                      </Button>
                    </div>
                  </div>

                  {task.description && (
                    <p className="text-xs text-gray-600 mb-2 line-clamp-2">{task.description}</p>
                  )}

                  <div className="flex gap-2 mb-2 flex-wrap">
                    {blocked && (
                      <Badge variant="destructive" className="text-xs">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Blockiert
                      </Badge>
                    )}
                    {isRecurring && (
                      <Badge variant="outline" className="text-xs">
                        <Repeat className="w-3 h-3 mr-1" />
                        Wiederkehrend
                      </Badge>
                    )}
                    {hasDependencies && (
                      <Badge variant="outline" className="text-xs">
                        <LinkIcon className="w-3 h-3 mr-1" />
                        Abhängigkeiten
                      </Badge>
                    )}
                  </div>

                  <TaskProgressBar taskId={task.id} compact={true} />

                  {task.due_date && (
                    <p className="text-xs text-gray-500 mt-2">
                      📅 {new Date(task.due_date).toLocaleDateString('de-DE')}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}