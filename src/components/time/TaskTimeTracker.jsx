import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Clock, Play, Pause, Save, Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function TaskTimeTracker({ taskId, orgId, onTimeUpdated }) {
  const [timeEntries, setTimeEntries] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [user, setUser] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [taskId]);

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setCurrentTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  async function loadData() {
    try {
      const [currentUser, entries] = await Promise.all([
        base44.auth.me(),
        base44.entities.TimeEntry.filter({ task_id: taskId })
      ]);
      setUser(currentUser);
      setTimeEntries(entries);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  const startTimer = () => {
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const saveTime = async () => {
    if (currentTime === 0) {
      toast.error('Bitte erfassen Sie mindestens 1 Minute Zeit');
      return;
    }

    try {
      const durationMinutes = Math.round(currentTime / 60);
      const now = new Date();
      const startedAt = new Date(now.getTime() - currentTime * 1000);

      await base44.entities.TimeEntry.create({
        task_id: taskId,
        org_id: orgId,
        user_id: user.id,
        user_name: user.full_name,
        duration_minutes: durationMinutes,
        started_at: startedAt.toISOString(),
        ended_at: now.toISOString(),
        notes: notes || null,
        is_active: false
      });

      toast.success(`${durationMinutes} Minute(n) erfasst`);
      setCurrentTime(0);
      setNotes('');
      setIsRunning(false);
      await loadData();
      onTimeUpdated?.();
    } catch (error) {
      console.error('Error saving time:', error);
      toast.error('Fehler beim Speichern der Zeit');
    }
  };

  const totalMinutes = timeEntries.reduce((sum, entry) => sum + entry.duration_minutes, 0) + Math.round(currentTime / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (loading) return <div className="text-center py-4 text-gray-500">Laden...</div>;

  return (
    <Card className="p-4 space-y-4">
      <div>
        <h3 className="font-semibold flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4" />
          Zeiterfassung
        </h3>

        {/* Timer Display */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 mb-4 text-center">
          <div className="text-5xl font-mono font-bold text-blue-600 mb-3">
            {formatTime(currentTime)}
          </div>
          <div className="flex gap-2 justify-center mb-4">
            {!isRunning ? (
              <Button
                onClick={startTimer}
                className="bg-green-600 hover:bg-green-700"
              >
                <Play className="w-4 h-4 mr-2" />
                Starten
              </Button>
            ) : (
              <Button
                onClick={pauseTimer}
                className="bg-yellow-600 hover:bg-yellow-700"
              >
                <Pause className="w-4 h-4 mr-2" />
                Stoppen
              </Button>
            )}
            <Button
              onClick={saveTime}
              disabled={currentTime === 0}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Save className="w-4 h-4 mr-2" />
              Speichern
            </Button>
          </div>

          <div className="text-sm text-gray-600 mb-3">
            <span className="font-semibold">{hours}h {minutes}m</span> insgesamt
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notizen zur Zeiterfassung (optional)"
            className="w-full px-3 py-2 border rounded-lg text-sm resize-none"
            rows="2"
          />
        </div>

        {/* Time Entries List */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Erfasste Zeiteinträge</h4>
          {timeEntries.length === 0 ? (
            <p className="text-xs text-gray-500">Keine Zeiteinträge</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {timeEntries.map(entry => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded border text-sm"
                >
                  <div>
                    <p className="font-medium">{entry.duration_minutes} Minuten</p>
                    <p className="text-xs text-gray-600">
                      {new Date(entry.started_at).toLocaleString('de-DE')}
                    </p>
                    {entry.notes && (
                      <p className="text-xs text-gray-500 mt-1">📝 {entry.notes}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm mt-4">
          <p className="text-blue-900 font-semibold">
            Gesamtzeit: <span className="text-lg">{hours}h {minutes}m</span>
          </p>
        </div>
      </div>
    </Card>
  );
}