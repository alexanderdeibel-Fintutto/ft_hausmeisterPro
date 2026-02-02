import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Wifi, WifiOff, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function AdvancedOfflineSync() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState('idle');
  const [queuedChanges, setQueuedChanges] = useState(12);
  const [syncProgress, setSyncProgress] = useState(0);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Verbunden. Synchronisiere...');
      handleSync();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.info('Offline. Änderungen werden lokal gespeichert.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSync = async () => {
    setSyncStatus('syncing');
    let progress = 0;

    const interval = setInterval(() => {
      progress += Math.random() * 30;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setSyncProgress(100);
        setSyncStatus('success');
        setQueuedChanges(0);
        setTimeout(() => setSyncStatus('idle'), 2000);
      } else {
        setSyncProgress(Math.min(progress, 99));
      }
    }, 300);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            {isOnline ? (
              <>
                <Wifi className="w-4 h-4 text-green-600" />
                Online
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-red-600" />
                Offline
              </>
            )}
          </span>
          {syncStatus === 'syncing' && <Loader className="w-4 h-4 animate-spin" />}
          {syncStatus === 'success' && <CheckCircle className="w-4 h-4 text-green-600" />}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Status */}
        <div className="p-2 bg-gray-50 rounded text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-gray-600">Ausstehende Änderungen:</span>
            <Badge className="bg-blue-100 text-blue-800">{queuedChanges}</Badge>
          </div>
          <p className="text-gray-500 text-xs">
            {isOnline ? 'Bereit zu synchronisieren' : 'Speichern Sie lokal'}
          </p>
        </div>

        {/* Progress */}
        {syncStatus === 'syncing' && (
          <>
            <Progress value={syncProgress} className="h-2" />
            <p className="text-xs text-center text-gray-600">
              Synchronisierung {Math.round(syncProgress)}%
            </p>
          </>
        )}

        {syncStatus === 'success' && (
          <div className="p-2 bg-green-50 border border-green-200 rounded text-xs text-green-800 flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Erfolgreich synchronisiert
          </div>
        )}

        {/* Sync Button */}
        <Button
          onClick={handleSync}
          disabled={!isOnline || syncStatus === 'syncing' || queuedChanges === 0}
          className="w-full gap-2 text-xs"
        >
          {syncStatus === 'syncing' ? (
            <>
              <Loader className="w-3 h-3 animate-spin" />
              Wird synchronisiert...
            </>
          ) : (
            <>
              <Wifi className="w-3 h-3" />
              Jetzt synchronisieren
            </>
          )}
        </Button>

        {/* Conflict Info */}
        {queuedChanges > 0 && (
          <div className="p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold">Änderungen im Warteschlange</p>
              <p>Diese werden synchronisiert, wenn Sie online sind.</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}