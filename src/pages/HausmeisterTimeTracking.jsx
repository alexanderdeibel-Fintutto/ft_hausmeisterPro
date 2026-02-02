import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Pause, StopCircle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function HausmeisterTimeTracking() {
  const [entries, setEntries] = useState([]);
  const [activeEntry, setActiveEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [totalHours, setTotalHours] = useState(0);

  useEffect(() => {
    loadTimeEntries();
    const interval = setInterval(loadTimeEntries, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadTimeEntries = async () => {
    try {
      const entries = await base44.entities.TimeEntry.list('-start_time', 20);
      setEntries(entries || []);
      
      // Calculate total hours
      const total = (entries || []).reduce((sum, e) => {
        return sum + (e.duration_minutes || 0) / 60;
      }, 0);
      setTotalHours(total);

      // Set active entry
      const active = (entries || []).find(e => e.status === 'running');
      setActiveEntry(active);
    } catch (err) {
      console.error('Load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const startTracking = async (taskId = null) => {
    try {
      const entry = await base44.entities.TimeEntry.create({
        org_id: '',
        user_id: '',
        task_id: taskId,
        start_time: new Date().toISOString(),
        entry_type: 'work',
        status: 'running'
      });
      setActiveEntry(entry);
      toast.success('Zeit-Tracking gestartet');
    } catch (err) {
      toast.error('Fehler beim Start');
    }
  };

  const stopTracking = async () => {
    if (!activeEntry) return;
    try {
      const endTime = new Date();
      const duration = Math.round((endTime - new Date(activeEntry.start_time)) / 60000);
      
      await base44.entities.TimeEntry.update(activeEntry.id, {
        end_time: endTime.toISOString(),
        duration_minutes: duration,
        status: 'recorded'
      });
      
      setActiveEntry(null);
      loadTimeEntries();
      toast.success('Zeit-Tracking gestoppt');
    } catch (err) {
      toast.error('Fehler beim Stop');
    }
  };

  const deleteEntry = async (entryId) => {
    if (!confirm('Wirklich löschen?')) return;
    try {
      await base44.entities.TimeEntry.delete(entryId);
      loadTimeEntries();
      toast.success('Eintrag gelöscht');
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  if (loading) return <div className="p-8">Lädt...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Zeit-Tracking</h1>

        {/* Active Timer */}
        {activeEntry && (
          <Card className="mb-8 border-2 border-blue-500 bg-blue-50">
            <CardHeader>
              <CardTitle>Aktive Zeitmessung</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-lg font-mono">
                  {(() => {
                    const elapsed = new Date() - new Date(activeEntry.start_time);
                    const hours = Math.floor(elapsed / 3600000);
                    const minutes = Math.floor((elapsed % 3600000) / 60000);
                    const seconds = Math.floor((elapsed % 60000) / 1000);
                    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                  })()}
                </div>
                <Button
                  onClick={stopTracking}
                  className="bg-red-600 hover:bg-red-700"
                >
                  <StopCircle className="w-4 h-4 mr-2" />
                  Stopp
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {!activeEntry && (
          <Button onClick={() => startTracking()} className="mb-8 bg-green-600">
            <Play className="w-4 h-4 mr-2" />
            Starten
          </Button>
        )}

        {/* Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Zusammenfassung</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-gray-900">
              {totalHours.toFixed(1)}h
            </p>
            <p className="text-sm text-gray-600">Gesamte Stunden diese Woche</p>
          </CardContent>
        </Card>

        {/* Time Entries */}
        <Card>
          <CardHeader>
            <CardTitle>Zeiteinträge</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {entries.map(entry => (
                <div key={entry.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900">
                      {new Date(entry.start_time).toLocaleDateString('de-DE')}
                    </p>
                    <p className="text-sm text-gray-600">
                      {new Date(entry.start_time).toLocaleTimeString('de-DE')} - {entry.end_time ? new Date(entry.end_time).toLocaleTimeString('de-DE') : 'läuft'}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold">{(entry.duration_minutes || 0) / 60}h</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}