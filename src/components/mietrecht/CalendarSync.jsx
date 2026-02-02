import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function CalendarSync({ conversationId }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(false);

  const extractDates = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('extractMietrechtDates', {
        conversation_id: conversationId
      });

      if (response.events && response.events.length > 0) {
        setEvents(response.events);
        toast.success(`${response.events.length} Termine gefunden`);
      } else {
        toast.info('Keine Termine in dieser Konversation gefunden');
        setEvents([]);
      }
    } catch (err) {
      toast.error('Fehler beim Extrahieren der Termine');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const syncToCalendar = async () => {
    if (events.length === 0) return;

    setSyncing(true);
    try {
      const response = await base44.functions.invoke('syncToMietrechtCalendar', {
        events: events,
        calendar_id: 'primary'
      });

      if (response.synced_events) {
        const successful = response.synced_events.filter(e => e.status === 'synced').length;
        toast.success(`${successful}/${response.synced_events.length} Termine synchronisiert`);
        setSynced(true);
      }
    } catch (err) {
      toast.error('Fehler beim Synchronisieren');
      console.error(err);
    } finally {
      setSyncing(false);
    }
  };

  if (events.length === 0) {
    return (
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            Kalender-Sync
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-4">
            Extrahiere wichtige Termine aus dieser Konversation und synchronisiere sie mit deinem Google Calendar.
          </p>
          <Button 
            onClick={extractDates} 
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {loading ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Termine werden extrahiert...
              </>
            ) : (
              <>
                <Calendar className="w-4 h-4 mr-2" />
                Termine extrahieren
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          Kalender-Sync ({events.length} Termine)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          {events.map((event, idx) => (
            <div key={idx} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{event.title}</p>
                  <p className="text-xs text-gray-600 mt-1">{event.date}</p>
                  <p className="text-sm text-gray-700 mt-1">{event.description}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded whitespace-nowrap ml-2 ${
                  event.type === 'kuendigung' ? 'bg-red-100 text-red-800' :
                  event.type === 'zahlung' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {event.type}
                </span>
              </div>
            </div>
          ))}
        </div>

        {synced ? (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="text-sm text-green-800">Synchronisiert mit Google Calendar</p>
          </div>
        ) : (
          <Button 
            onClick={syncToCalendar} 
            disabled={syncing}
            className="w-full bg-green-600 hover:bg-green-700"
          >
            {syncing ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Wird synchronisiert...
              </>
            ) : (
              <>
                <Calendar className="w-4 h-4 mr-2" />
                Mit Google Calendar synchronisieren
              </>
            )}
          </Button>
        )}

        <Button 
          onClick={extractDates}
          variant="outline"
          className="w-full"
        >
          Neue Termine suchen
        </Button>
      </CardContent>
    </Card>
  );
}