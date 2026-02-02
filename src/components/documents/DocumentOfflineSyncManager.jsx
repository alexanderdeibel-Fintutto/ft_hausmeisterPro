import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Wifi, WifiOff, Loader, Check, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentOfflineSyncManager() {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [syncQueue, setSyncQueue] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  useEffect(() => {
    window.addEventListener('online', () => setIsOnline(true));
    window.addEventListener('offline', () => setIsOnline(false));

    return () => {
      window.removeEventListener('online', () => setIsOnline(true));
      window.removeEventListener('offline', () => setIsOnline(false));
    };
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      // Simulate sync
      await new Promise(resolve => setTimeout(resolve, 2000));
      setSyncQueue([]);
      setLastSync(new Date());
      toast.success(`${syncQueue.length} Änderungen synchronisiert`);
    } catch (error) {
      toast.error('Sync fehlgeschlagen');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          {isOnline ? (
            <Wifi className="w-4 h-4 text-green-600" />
          ) : (
            <WifiOff className="w-4 h-4 text-red-600" />
          )}
          Offline-Synchronisation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Status */}
        <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
          <div className="text-xs">
            <p className="font-medium text-gray-900">
              {isOnline ? 'Online' : 'Offline'}
            </p>
            {lastSync && (
              <p className="text-gray-500 text-xs">
                Letzter Sync: {lastSync.toLocaleTimeString('de-DE')}
              </p>
            )}
          </div>
          <Badge className={isOnline ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
            {isOnline ? 'Verbunden' : 'Offline'}
          </Badge>
        </div>

        {/* Sync Queue */}
        {syncQueue.length > 0 && (
          <div className="p-2 bg-blue-50 rounded border border-blue-200">
            <p className="text-xs font-medium text-blue-900 mb-2">
              {syncQueue.length} Änderungen ausstehend
            </p>
            <div className="space-y-1 max-h-32 overflow-y-auto text-xs text-blue-800">
              {syncQueue.map((item, idx) => (
                <p key={idx}>• {item}</p>
              ))}
            </div>
          </div>
        )}

        {/* Sync Button */}
        <Button
          onClick={handleSync}
          disabled={syncing || !isOnline || syncQueue.length === 0}
          className="w-full gap-2 text-xs"
        >
          {syncing ? (
            <>
              <Loader className="w-3 h-3 animate-spin" />
              Synchronisiert...
            </>
          ) : (
            <>
              <Check className="w-3 h-3" />
              Jetzt synchronisieren
            </>
          )}
        </Button>

        {/* Info */}
        {!isOnline && (
          <div className="p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
            Offline-Modus: Änderungen werden synchronisiert, wenn Verbindung hergestellt wird
          </div>
        )}
      </CardContent>
    </Card>
  );
}