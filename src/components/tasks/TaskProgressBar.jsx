import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function TaskProgressBar({ taskId, compact = false }) {
  const { data: subtasks = [] } = useQuery({
    queryKey: ['subtasks', taskId],
    queryFn: () => base44.entities.Subtask.filter({ task_id: taskId })
  });

  const completedCount = subtasks.filter(s => s.completed).length;
  const totalCount = subtasks.length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  if (totalCount === 0) return null;

  return (
    <div className={compact ? 'space-y-1' : 'space-y-2'}>
      <div className="flex items-center justify-between">
        <span className={`${compact ? 'text-xs' : 'text-sm'} font-medium text-gray-600`}>
          Fortschritt
        </span>
        <span className={`${compact ? 'text-xs' : 'text-sm'} font-semibold text-gray-900`}>
          {completedCount}/{totalCount}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            percentage === 100
              ? 'bg-green-500'
              : percentage >= 75
              ? 'bg-blue-500'
              : percentage >= 50
              ? 'bg-yellow-500'
              : 'bg-orange-500'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className={`${compact ? 'text-xs' : 'text-sm'} text-gray-500`}>
        {percentage}% abgeschlossen
      </p>
    </div>
  );
}