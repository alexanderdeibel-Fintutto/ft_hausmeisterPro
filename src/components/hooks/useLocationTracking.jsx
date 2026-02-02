import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

export default function useLocationTracking(buildingId = null, taskId = null) {
  const [isTracking, setIsTracking] = useState(false);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [watchId, setWatchId] = useState(null);

  const startTracking = async () => {
    if (!navigator.geolocation) {
      setError('Geolokalisierung nicht unterstützt');
      return false;
    }

    return new Promise((resolve) => {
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
            setIsTracking(true);
            setError(null);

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
                console.error('Watch position error:', error);
                setError(error.message);
              },
              {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
              }
            );

            setWatchId(id);
            resolve(true);
          } catch (error) {
            setError(error.message);
            resolve(false);
          }
        },
        (error) => {
          setError(error.message);
          resolve(false);
        }
      );
    });
  };

  const stopTracking = async () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }

    try {
      await base44.functions.invoke('stopLocationTracking', {});
      setIsTracking(false);
      setError(null);
      return true;
    } catch (error) {
      setError(error.message);
      return false;
    }
  };

  return {
    isTracking,
    location,
    error,
    startTracking,
    stopTracking
  };
}