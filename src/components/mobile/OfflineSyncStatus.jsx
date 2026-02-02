import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Activity, AlertCircle, CheckCircle2, WifiOff } from 'lucide-react';
import { useOfflineSyncManager } from '../hooks/useOfflineSyncManager';
import { toast } from 'sonner';

export default function OfflineSyncStatus() {
  const { performFullSync, isSyncing, syncProgress, getPendingCount, pendingItems } = useOfflineSyncManager();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && pendingItems === 0) return null;

  const syncPercentage = syncProgress.total > 0 
    ? Math.round((syncProgress.completed / syncProgress.total) * 100)
    : 0;

  return (
    <Card className={`p-4 mb-4 ${isOnline ? 'border-blue-200 bg-blue-50' : 'border-yellow-200 bg-yellow-50'}`}>
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          {!isOnline ? (
            <>
              <WifiOff className="w-5 h-5 text-yellow-600 flex-shrink-0" />
              <span className="font-medium text-yellow-900">Offline-Modus aktiv</span>
            </>
          ) : isSyncing ? (
            <>
              <Activity className="w-5 h-5 text-blue-600 animate-spin flex-shrink-0" />
              <span className="font-medium text-blue-900">Synchronisiere...</span>
            </>
          ) : (
            <>
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <span className="font-medium text-blue-900">{pendingItems} Einträge warten auf Sync</span>
            </>
          )}
        </div>

        {isSyncing && (
          <div className="space-y-2">
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-blue-600 h-full transition-all duration-300"
                style={{width: `${syncPercentage}%`}}
              />
            </div>
            <p className="text-xs text-gray-600">
              {syncProgress.completed} von {syncProgress.total} synchronisiert
            </p>
          </div>
        )}

        {isOnline && !isSyncing && pendingItems > 0 && (
          <Button
            onClick={performFullSync}
            disabled={isSyncing}
            size="sm"
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Jetzt synchronisieren
          </Button>
        )}

        {!isOnline && (
          <p className="text-xs text-yellow-700">
            Ihre Änderungen werden lokal gespeichert und automatisch synchronisiert, wenn eine Verbindung verfügbar ist.
          </p>
        )}
      </div>
    </Card>
  );
}