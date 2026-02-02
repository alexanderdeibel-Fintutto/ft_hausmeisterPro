import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Pause, Square, MapPin, Wifi } from 'lucide-react';
import { supabase } from '../services/supabase';
import { gpsTracker } from '../services/gps-tracker';
import useOfflineStorage, { useOfflineTimeEntry } from '../hooks/useOfflineStorage';
import syncQueue from '../services/sync-queue';
import { toast } from 'sonner';

export default function TimeTracker({ taskId, userId, orgId }) {
    const { isOnline, storage } = useOfflineStorage();
    const { createTimeEntry } = useOfflineTimeEntry(userId, taskId);
    
    const [isRunning, setIsRunning] = useState(false);
    const [activeEntry, setActiveEntry] = useState(null);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [error, setError] = useState(null);
    const [gpsEnabled, setGpsEnabled] = useState(false);
    const [location, setLocation] = useState(null);
    const [stopGpsTracking, setStopGpsTracking] = useState(null);

    useEffect(() => {
        if (taskId && userId) {
            loadActiveEntry();
        }
    }, [taskId, userId]);

    useEffect(() => {
        let interval;
        if (isRunning && activeEntry) {
            interval = setInterval(() => {
                const startTime = new Date(activeEntry.started_at).getTime();
                const now = Date.now();
                setElapsedTime(Math.floor((now - startTime) / 1000));
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isRunning, activeEntry]);

    const loadActiveEntry = async () => {
        try {
            setError(null);
            const { data, error: queryError } = await supabase
                .from('time_entries')
                .select('*')
                .eq('task_id', taskId)
                .eq('user_id', userId)
                .eq('is_running', true)
                .maybeSingle();

            if (queryError) throw queryError;

            if (data) {
                setActiveEntry(data);
                setIsRunning(true);
                const startTime = new Date(data.started_at).getTime();
                setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
            }
        } catch (error) {
            console.error('Error loading active entry:', error);
            setError('Fehler beim Laden');
        }
    };

    const startTimer = async () => {
        try {
            setError(null);
            
            // Starte GPS-Tracking wenn aktiviert
            let stopTracking = null;
            if (gpsEnabled) {
                stopTracking = gpsTracker.startTracking(userId, taskId, (location) => {
                    setLocation(location);
                });
            }

            const entryData = {
                user_id: userId,
                org_id: orgId,
                task_id: taskId,
                entry_date: new Date().toISOString().split('T')[0],
                started_at: new Date().toISOString(),
                entry_type: 'arbeit',
                gps_start_lat: location?.latitude || null,
                gps_start_lng: location?.longitude || null
            };

            if (isOnline) {
                const { data, error: insertError } = await supabase
                    .from('time_entries')
                    .insert([{
                        ...entryData,
                        is_running: true,
                        duration_minutes: 0
                    }])
                    .select()
                    .single();

                if (insertError) throw insertError;
                setActiveEntry(data);
            } else {
                // Offline: Lokale Speicherung + Queue
                const localId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                const offlineEntry = {
                    id: localId,
                    ...entryData,
                    is_running: true,
                    duration_minutes: 0
                };
                
                await storage.put('time_entries', offlineEntry);
                setActiveEntry(offlineEntry);
            }

            setIsRunning(true);
            setElapsedTime(0);
            setStopGpsTracking(() => stopTracking);
            toast.success('Zeiterfassung gestartet');
        } catch (error) {
            console.error('Error starting timer:', error);
            setError('Fehler beim Starten');
            toast.error('Fehler beim Starten');
        }
    };

    const pauseTimer = async () => {
        if (!activeEntry) return;

        try {
            setError(null);
            const durationMinutes = Math.floor(elapsedTime / 60);
            
            const { error: updateError } = await supabase
                .from('time_entries')
                .update({
                    is_running: false,
                    duration_minutes: durationMinutes,
                    end_time: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
                })
                .eq('id', activeEntry.id);

            if (updateError) throw updateError;

            setIsRunning(false);
            toast.success('Zeiterfassung pausiert');
        } catch (error) {
            console.error('Error pausing timer:', error);
            setError('Fehler beim Pausieren');
            toast.error('Fehler beim Pausieren');
        }
    };

    const stopTimer = async () => {
        if (!activeEntry) return;

        try {
            setError(null);
            const durationMinutes = Math.floor(elapsedTime / 60);
            
            // Stoppe GPS-Tracking
            if (stopGpsTracking) {
                stopGpsTracking();
            }

            const updateData = {
                duration_minutes: durationMinutes,
                end_time: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
                gps_end_lat: location?.latitude || null,
                gps_end_lng: location?.longitude || null
            };

            if (isOnline) {
                const { error: updateError } = await supabase
                    .from('time_entries')
                    .update({
                        is_running: false,
                        status: 'logged',
                        ...updateData
                    })
                    .eq('id', activeEntry.id);

                if (updateError) throw updateError;
            } else {
                // Offline: Lokales Update + Queue
                const updatedEntry = {
                    ...activeEntry,
                    is_running: false,
                    status: 'logged',
                    ...updateData
                };
                
                await storage.put('time_entries', updatedEntry);
                
                await syncQueue.addToQueue({
                    type: 'time_entry',
                    data: {
                        localId: activeEntry.id,
                        ...updatedEntry
                    }
                });
            }

            setActiveEntry(null);
            setIsRunning(false);
            setElapsedTime(0);
            setStopGpsTracking(null);
            toast.success(`${durationMinutes} Minuten erfasst`);
        } catch (error) {
            console.error('Error stopping timer:', error);
            setError('Fehler beim Beenden');
            toast.error('Fehler beim Beenden');
        }
    };

    const formatTime = (seconds) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <Card className="p-4">
            {error && (
                <div className="mb-3 p-2 bg-red-100 border border-red-300 rounded text-sm text-red-700">
                    {error}
                </div>
            )}
            {!isOnline && (
                <div className="mb-3 p-2 bg-amber-100 border border-amber-300 rounded text-sm text-amber-700 flex items-center gap-2">
                    <Wifi className="w-4 h-4 line-through" />
                    Offline-Modus aktiv
                </div>
            )}
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Zeiterfassung</h3>
                <div className="text-2xl font-mono text-emerald-600">
                    {formatTime(elapsedTime)}
                </div>
            </div>
            
            <div className="flex gap-2">
                <Button
                    type="button"
                    variant={gpsEnabled ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setGpsEnabled(!gpsEnabled)}
                    title="GPS-Tracking aktivieren"
                >
                    <MapPin className="w-4 h-4" />
                </Button>
                {!isRunning ? (
                    <Button
                        onClick={startTimer}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                    >
                        <Play className="w-4 h-4 mr-2" />
                        Start
                    </Button>
                ) : (
                    <>
                        <Button
                            onClick={pauseTimer}
                            variant="outline"
                            className="flex-1"
                        >
                            <Pause className="w-4 h-4 mr-2" />
                            Pause
                        </Button>
                        <Button
                            onClick={stopTimer}
                            variant="destructive"
                            className="flex-1"
                        >
                            <Square className="w-4 h-4 mr-2" />
                            Stopp
                        </Button>
                    </>
                )}
            </div>
            {location && gpsEnabled && (
                <div className="mt-2 text-xs text-gray-600">
                    📍 {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                </div>
            )}
        </Card>
    );
}