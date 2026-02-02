import React from 'react';
import { MapPin, Calendar, AlertCircle, Clock, CheckCircle, Circle } from 'lucide-react';
import { format } from 'date-fns';

const priorityStyles = {
  low: 'bg-blue-100 text-blue-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800'
};

const priorityLabels = {
  low: '🟢 Niedrig',
  medium: '🟡 Mittel',
  high: '🔴 Hoch'
};

const statusIcons = {
  'offen': <Circle className="w-5 h-5 text-gray-400" />,
  'in_arbeit': <Clock className="w-5 h-5 text-blue-500" />,
  'abgeschlossen': <CheckCircle className="w-5 h-5 text-green-500" />
};

export default function TaskCard({ task, onClick }) {
  const dueDate = task.due_date ? new Date(task.due_date) : null;
  const isOverdue = dueDate && dueDate < new Date() && task.status !== 'abgeschlossen';

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow hover:shadow-md transition cursor-pointer p-4 md:p-6 border-l-4 border-blue-500"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="flex-shrink-0 mt-1">
            {statusIcons[task.status] || statusIcons['offen']}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate text-base md:text-lg">
              {task.title}
            </h3>
            {task.description && (
              <p className="text-gray-600 text-sm line-clamp-2 mt-1">
                {task.description}
              </p>
            )}
            <div className="flex flex-wrap gap-2 mt-3">
              <span className={`text-xs font-medium px-2.5 py-1 rounded ${priorityStyles[task.priority]}`}>
                {priorityLabels[task.priority]}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 text-sm text-gray-600">
        {task.building && (
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">
              {task.building.name}
              {task.unit && ` - ${task.unit.name}`}
            </span>
          </div>
        )}
        {dueDate && (
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 flex-shrink-0" />
            <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
              {format(dueDate, 'dd.MM.yyyy')}
              {isOverdue && ' (Überfällig)'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}