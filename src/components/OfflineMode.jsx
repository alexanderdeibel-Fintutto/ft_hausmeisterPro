import React, { useState, useEffect } from 'react';
import { WifiOff, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';

export default function OfflineMode() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncQueue, setSyncQueue] = useState([]);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Verbunden! Daten werden synchronisiert...');
      syncOfflineData();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.info('Du bist offline. Änderungen werden lokal gespeichert.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const saveOfflineData = (key, data) => {
    const existingQueue = JSON.parse(localStorage.getItem('syncQueue') || '[]');
    existingQueue.push({ key, data, timestamp: new Date().toISOString() });
    localStorage.setItem('syncQueue', JSON.stringify(existingQueue));
    setSyncQueue(existingQueue);
  };

  const syncOfflineData = async () => {
    setSyncing(true);
    const queue = JSON.parse(localStorage.getItem('syncQueue') || '[]');

    for (const item of queue) {
      try {
        // Sync logic would go here
        await new Promise(r => setTimeout(r, 500));
      } catch (err) {
        console.error('Sync error:', err);
      }
    }

    localStorage.removeItem('syncQueue');
    setSyncQueue([]);
    setSyncing(false);
  };

  if (!isOnline) {
    return (
      <Card className="fixed top-4 right-4 bg-red-50 border-red-300 z-50">
        <CardContent className="pt-4 flex items-center gap-3">
          <WifiOff className="w-5 h-5 text-red-600" />
          <div>
            <p className="font-semibold text-red-900">Du bist offline</p>
            <p className="text-sm text-red-700">Änderungen werden lokal gespeichert</p>
            {syncQueue.length > 0 && (
              <p className="text-xs text-red-600 mt-1">
                {syncQueue.length} Änderungen bereit zum Synchronisieren
              </p>
            )}
          </div>
          {syncing && <Clock className="w-4 h-4 animate-spin text-red-600" />}
        </CardContent>
      </Card>
    );
  }

  return null;
}