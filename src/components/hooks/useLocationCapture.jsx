import { useState, useCallback, useRef } from 'react';
import { toast } from 'sonner';

export function useLocationCapture() {
  const [location, setLocation] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [accuracy, setAccuracy] = useState(null);
  const watchIdRef = useRef(null);

  const captureLocation = useCallback(async (options = {}) => {
    const { 
      enableHighAccuracy = true,
      timeout = 10000,
      maximumAge = 0
    } = options;

    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        toast.error('Geolocation nicht unterstützt');
        reject(new Error('Geolocation not supported'));
        return;
      }

      setIsCapturing(true);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          
          setLocation({ latitude, longitude });
          setAccuracy(accuracy);
          setIsCapturing(false);

          // Reverse geocoding für Adresse (optional)
          reverseGeocode(latitude, longitude)
            .then(address => {
              resolve({
                latitude,
                longitude,
                accuracy,
                address,
                timestamp: new Date().toISOString()
              });
            })
            .catch(() => {
              resolve({
                latitude,
                longitude,
                accuracy,
                timestamp: new Date().toISOString()
              });
            });
        },
        (error) => {
          setIsCapturing(false);
          console.error('Location error:', error);
          
          let message = 'Fehler beim Erfassen der Position';
          if (error.code === error.PERMISSION_DENIED) {
            message = 'Standortzugriff verweigert. Bitte in den Einstellungen zulassen.';
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            message = 'Standort nicht verfügbar';
          } else if (error.code === error.TIMEOUT) {
            message = 'Zeitüberschreitung beim Erfassen der Position';
          }
          
          toast.error(message);
          reject(error);
        },
        { enableHighAccuracy, timeout, maximumAge }
      );
    });
  }, []);

  const startContinuousTracking = useCallback((callback, options = {}) => {
    if (!navigator.geolocation) {
      toast.error('Geolocation nicht unterstützt');
      return;
    }

    const watchOptions = {
      enableHighAccuracy: options.enableHighAccuracy ?? true,
      timeout: options.timeout ?? 10000,
      maximumAge: options.maximumAge ?? 1000
    };

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setLocation({ latitude, longitude });
        setAccuracy(accuracy);
        
        callback({
          latitude,
          longitude,
          accuracy,
          timestamp: new Date().toISOString()
        });
      },
      (error) => {
        console.error('Tracking error:', error);
        toast.error('Fehler beim Standort-Tracking');
      },
      watchOptions
    );
  }, []);

  const stopContinuousTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  return {
    location,
    accuracy,
    isCapturing,
    captureLocation,
    startContinuousTracking,
    stopContinuousTracking
  };
}

// Helper function for reverse geocoding
async function reverseGeocode(latitude, longitude) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
    );
    const data = await response.json();
    return data.address?.road || data.address?.hamlet || data.address?.village || 'Adresse nicht verfügbar';
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return null;
  }
}