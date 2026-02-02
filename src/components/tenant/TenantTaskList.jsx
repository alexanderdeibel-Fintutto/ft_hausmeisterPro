import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, AlertCircle, ChevronRight, Star } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';
import TaskRatingDialog from './TaskRatingDialog';

const STATUS_MAP = {
  open: { label: 'Offen', icon: AlertCircle, color: 'text-blue-600', bg: 'bg-blue-100' },
  in_progress: { label: 'In Arbeit', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100' },
  completed: { label: 'Erledigt', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100' },
  waiting: { label: 'Wartet', icon: Clock, color: 'text-gray-600', bg: 'bg-gray-100' },
  cancelled: { label: 'Abgebrochen', icon: AlertCircle, color: 'text-gray-600', bg: 'bg-gray-100' }
};

export default function TenantTaskList({ unitId, filter = {} }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [ratingTask, setRatingTask] = useState(null);

  useEffect(() => {
    loadTasks();
  }, [unitId]);

  const loadTasks = async () => {
    try {
      setLoading(true);

      let query = supabase
        .from('tasks')
        .select('*')
        .eq('unit_id', unitId)
        .order('created_at', { ascending: false });

      // Apply filters
      if (filter.status?.length > 0) {
        query = query.in('status', filter.status);
      }

      const { data, error } = await query;

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error('Error loading tasks:', error);
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-gray-100 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <Card className="p-8 text-center border-gray-200">
        <CheckCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
        <p className="text-gray-500">Keine Aufgaben vorhanden</p>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {tasks.map(task => {
        const statusInfo = STATUS_MAP[task.status] || STATUS_MAP.open;
        const StatusIcon = statusInfo.icon;
        const isExpanded = expandedId === task.id;

        return (
          <Card
            key={task.id}
            className="overflow-hidden border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => setExpandedId(isExpanded ? null : task.id)}
          >
            <div className="p-4">
              {/* Header */}
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${statusInfo.bg}`}>
                  <StatusIcon className={`w-5 h-5 ${statusInfo.color}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{task.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {task.due_date
                      ? `Fällig: ${format(new Date(task.due_date), 'dd. MMM yyyy', { locale: de })}`
                      : 'Kein Fälligkeitsdatum'}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <Badge variant="outline">{statusInfo.label}</Badge>
                  <ChevronRight
                    className={`w-5 h-5 text-gray-400 transition-transform ${
                      isExpanded ? 'rotate-90' : ''
                    }`}
                  />
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                  {task.description && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Beschreibung</p>
                      <p className="text-sm text-gray-600">{task.description}</p>
                    </div>
                  )}

                  {task.priority && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Priorität</p>
                      <Badge className="bg-orange-100 text-orange-800">
                        {task.priority === 'urgent' ? '🔴 Dringend' : task.priority}
                      </Badge>
                    </div>
                  )}

                  {task.estimated_duration_minutes && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Geschätzte Dauer</p>
                      <p className="text-sm text-gray-600">
                        {Math.round(task.estimated_duration_minutes / 60)} Stunden
                      </p>
                    </div>
                  )}

                  {task.completion_notes && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <p className="text-sm font-medium text-green-900 mb-1">Abschlussnotizen</p>
                      <p className="text-sm text-green-700">{task.completion_notes}</p>
                    </div>
                  )}

                  {/* Rating Section for Completed Tasks */}
                  {task.status === 'completed' && !task.rated && (
                    <button
                      onClick={() => setRatingTask(task)}
                      className="w-full mt-2 p-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Star className="w-4 h-4" />
                      Diese Aufgabe bewerten
                    </button>
                  )}

                  {task.rated && (
                    <div className="flex items-center gap-1 text-sm text-green-700 bg-green-50 p-2 rounded-lg">
                      <Star className="w-4 h-4 fill-current" />
                      ✓ Bewertet
                    </div>
                  )}

                  {task.started_at && (
                    <div className="text-xs text-gray-500 space-y-1">
                      <p>
                        Gestartet:{' '}
                        {format(new Date(task.started_at), 'dd.MM.yyyy HH:mm', { locale: de })}
                      </p>
                      {task.completed_at && (
                        <p>
                          Fertig:{' '}
                          {format(new Date(task.completed_at), 'dd.MM.yyyy HH:mm', {
                            locale: de
                          })}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>
        );
      })}

      {/* Rating Dialog */}
      {ratingTask && (
        <TaskRatingDialog
          task={ratingTask}
          onClose={() => setRatingTask(null)}
          onSuccess={() => {
            loadTasks();
            setRatingTask(null);
          }}
        />
      )}
    </div>
  );
}