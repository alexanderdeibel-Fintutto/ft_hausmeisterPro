import React, { useState, useEffect } from 'react';
import { Users, Circle, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function LiveTeamSync() {
  const [activeUsers, setActiveUsers] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    // Subscribe to task changes
    const unsubscribeTasks = base44.entities.Task.subscribe((event) => {
      const activity = {
        id: Date.now(),
        type: event.type,
        entity: 'Task',
        data: event.data,
        timestamp: new Date()
      };
      
      setRecentActivities(prev => [activity, ...prev.slice(0, 4)]);
      
      if (event.type === 'create') {
        toast.info(`📋 Neue Aufgabe: ${event.data.title}`);
      } else if (event.type === 'update' && event.data.status === 'completed') {
        toast.success(`✅ ${event.data.title} erledigt!`);
      }
    });

    // Subscribe to time entries
    const unsubscribeTime = base44.entities.TimeEntry.subscribe((event) => {
      if (event.type === 'create') {
        const activity = {
          id: Date.now(),
          type: 'time_start',
          entity: 'TimeEntry',
          data: event.data,
          timestamp: new Date()
        };
        setRecentActivities(prev => [activity, ...prev.slice(0, 4)]);
      }
    });

    return () => {
      unsubscribeTasks();
      unsubscribeTime();
    };
  }, []);

  if (recentActivities.length === 0) return null;

  return (
    <Card className="mb-6 border-l-4 border-l-green-500">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Circle className="w-3 h-3 text-green-500 fill-green-500 animate-pulse" />
          <h3 className="font-semibold text-sm">🔴 Live - Team Aktivität</h3>
        </div>

        <div className="space-y-2">
          {recentActivities.map(activity => (
            <div key={activity.id} className="flex items-start gap-3 text-sm">
              <div className="w-1 h-1 rounded-full bg-green-500 mt-2 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-gray-700 dark:text-gray-300">
                  {activity.type === 'create' && '➕ Neue Aufgabe erstellt'}
                  {activity.type === 'update' && '✏️ Aufgabe aktualisiert'}
                  {activity.type === 'delete' && '🗑️ Aufgabe gelöscht'}
                  {activity.type === 'time_start' && '⏱️ Zeit-Tracking gestartet'}
                  {activity.data.title && `: ${activity.data.title}`}
                </p>
                <p className="text-xs text-gray-500">
                  vor {Math.round((Date.now() - activity.timestamp.getTime()) / 1000)}s
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}