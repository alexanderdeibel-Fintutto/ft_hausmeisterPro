import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { MapPin, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function LocationTracker({ buildingId = null, taskId = null }) {
  const [isTracking, setIsTracking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [watchId, setWatchId] = useState(null);

  const startTracking = async () => {
    setIsLoading(true);

    if (!navigator.geolocation) {
      toast.error('Geolokalisierung nicht unterstützt');
      setIsLoading(false);
      return;
    }

    // Get initial location
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;

        try {
          await base44.functions.invoke('startLocationTracking', {
            latitude,
            longitude,
            accuracy,
            building_id: buildingId,
            task_id: taskId
          });

          setLocation({ latitude, longitude, accuracy });
          toast.success('Location Tracking gestartet');
          setIsTracking(true);

          // Watch position updates every 30 seconds
          const id = navigator.geolocation.watchPosition(
            async (position) => {
              const { latitude, longitude, accuracy, speed, heading } = position.coords;

              await base44.functions.invoke('updateLocationTracking', {
                latitude,
                longitude,
                accuracy,
                speed,
                heading,
                building_id: buildingId,
                task_id: taskId
              });

              setLocation({ latitude, longitude, accuracy });
            },
            (error) => {
              console.error('Geolocation error:', error);
              toast.error('Fehler beim Aktualisieren des Standorts');
            },
            {
              enableHighAccuracy: true,
              timeout: 10000,
              maximumAge: 0
            }
          );

          setWatchId(id);
        } catch (error) {
          console.error('Error starting tracking:', error);
          toast.error('Fehler beim Starten des Tracking');
          setIsTracking(false);
        } finally {
          setIsLoading(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        toast.error('Standortberechtigung erforderlich');
        setIsLoading(false);
      }
    );
  };

  const stopTracking = async () => {
    setIsLoading(true);

    try {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        setWatchId(null);
      }

      await base44.functions.invoke('stopLocationTracking', {});

      setIsTracking(false);
      toast.success('Location Tracking beendet');
    } catch (error) {
      console.error('Error stopping tracking:', error);
      toast.error('Fehler beim Beenden des Tracking');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        onClick={isTracking ? stopTracking : startTracking}
        disabled={isLoading}
        variant={isTracking ? 'destructive' : 'default'}
        className="w-full"
      >
        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        <MapPin className="w-4 h-4 mr-2" />
        {isTracking ? 'Tracking stoppen' : 'Tracking starten'}
      </Button>

      {location && (
        <div className="text-xs text-gray-600 text-center">
          <p>Lat: {location.latitude.toFixed(4)}</p>
          <p>Lon: {location.longitude.toFixed(4)}</p>
          <p>Genauigkeit: ±{Math.round(location.accuracy)}m</p>
        </div>
      )}
    </div>
  );
}