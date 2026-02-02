import React from 'react';
import { format, parseISO, differenceInDays, isToday } from 'date-fns';
import { de } from 'date-fns/locale';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function GanttChart({ tasks, onTaskClick }) {
  const [dateRange, setDateRange] = React.useState({
    start: new Date(),
    end: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
  });

  const { data: dependencies = [] } = useQuery({
    queryKey: ['allDependencies'],
    queryFn: () => base44.entities.TaskDependency.list()
  });

  const totalDays = differenceInDays(dateRange.end, dateRange.start);
  const dayWidth = 100 / totalDays;

  const getTaskPosition = (task) => {
    if (!task.due_date) return { start: 0, width: dayWidth };
    
    const taskDate = parseISO(task.due_date);
    const taskStart = Math.max(0, differenceInDays(taskDate, dateRange.start));
    return {
      start: taskStart * dayWidth,
      width: dayWidth * 3
    };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'done': return 'bg-green-500';
      case 'in_progress': return 'bg-blue-500';
      default: return 'bg-yellow-500';
    }
  };

  const getDependencyInfo = (taskId) => {
    return dependencies.filter(d => d.task_id === taskId);
  };

  return (
    <div className="w-full overflow-x-auto bg-white rounded-lg border">
      <div className="inline-block min-w-full">
        {/* Header */}
        <div className="sticky top-0 bg-gray-50 border-b">
          <div className="grid grid-cols-12 gap-0">
            <div className="col-span-3 p-3 border-r font-semibold text-sm text-gray-900">
              Task
            </div>
            <div className="col-span-9 p-3 grid" style={{ gridTemplateColumns: `repeat(${Math.ceil(totalDays / 7)}, 1fr)` }}>
              {Array.from({ length: Math.ceil(totalDays / 7) }).map((_, i) => {
                const weekStart = new Date(dateRange.start);
                weekStart.setDate(weekStart.getDate() + i * 7);
                return (
                  <div key={i} className="text-xs font-semibold text-gray-600 text-center px-2 py-1 border-r">
                    {format(weekStart, 'dd MMM', { locale: de })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tasks */}
        {tasks.map((task) => {
          const position = getTaskPosition(task);
          const deps = getDependencyInfo(task.id);

          return (
            <div
              key={task.id}
              className="border-b hover:bg-blue-50 transition cursor-pointer"
              onClick={() => onTaskClick?.(task)}
            >
              <div className="grid grid-cols-12 gap-0">
                {/* Task Info */}
                <div className="col-span-3 p-3 border-r flex flex-col">
                  <h4 className="font-medium text-sm text-gray-900 line-clamp-2">{task.title}</h4>
                  <div className="flex gap-1 mt-2">
                    {deps.map(dep => (
                      <span
                        key={dep.id}
                        className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded"
                      >
                        {dep.dependency_type === 'blocks' ? '🚫' : '🔗'}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Gantt Bar */}
                <div className="col-span-9 relative p-3">
                  <div className="h-8 relative">
                    {task.due_date && (
                      <div
                        className={`absolute h-full rounded-sm flex items-center px-2 text-xs font-semibold text-white ${getStatusColor(task.status)} transition`}
                        style={{
                          left: `${position.start}%`,
                          width: `${position.width}%`,
                          minWidth: '60px'
                        }}
                        title={`${task.title} - ${format(parseISO(task.due_date), 'dd.MM.yyyy')}`}
                      >
                        {task.title.slice(0, 8)}...
                      </div>
                    )}
                    {!task.due_date && (
                      <div className="text-xs text-gray-500 italic">Kein Fälligkeitsdatum</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}