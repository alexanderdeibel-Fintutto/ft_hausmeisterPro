import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, RefreshCw, CheckCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function GoogleCalendarSync() {
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  const syncToCalendar = async () => {
    setSyncing(true);
    try {
      // Get tasks with due dates
      const tasks = await base44.entities.Task.filter({
        due_date: { $ne: null },
        status: { $ne: 'completed' }
      });

      for (const task of tasks) {
        await base44.functions.invoke('syncToGoogleCalendar', {
          task_id: task.id,
          title: task.title,
          description: task.description,
          due_date: task.due_date,
          due_time: task.due_time || '09:00'
        });
      }

      setLastSync(new Date());
      toast.success(`✅ ${tasks.length} Aufgaben mit Google Calendar synchronisiert`);
    } catch (error) {
      console.error('Calendar sync failed:', error);
      toast.error('Synchronisation fehlgeschlagen');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Card className="border-l-4 border-l-blue-500">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Calendar className="w-6 h-6 text-blue-600" />
            <div>
              <h4 className="font-bold">📅 Google Calendar Sync</h4>
              {lastSync && (
                <p className="text-xs text-gray-500">
                  Zuletzt: {lastSync.toLocaleTimeString('de-DE')}
                </p>
              )}
            </div>
          </div>
          <Button
            onClick={syncToCalendar}
            disabled={syncing}
            className="bg-blue-600"
          >
            {syncing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Sync
              </>
            )}
          </Button>
        </div>
        <p className="text-sm text-gray-600">
          Alle offenen Aufgaben werden automatisch zu deinem Google Calendar hinzugefügt.
        </p>
      </div>
    </Card>
  );
}