import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function EnhancedOfflineSync() {
  const [online, setOnline] = useState(navigator.onLine);
  const [pendingSync, setPendingSync] = useState([]);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      toast.success('🟢 Online - Synchronisiere Daten...');
      syncPendingData();
    };

    const handleOffline = () => {
      setOnline(false);
      toast.warning('🔴 Offline - Daten werden lokal gespeichert');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Load pending sync items
    loadPendingSync();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadPendingSync = () => {
    try {
      const pending = JSON.parse(localStorage.getItem('pendingSync') || '[]');
      setPendingSync(pending);
    } catch (error) {
      console.error('Failed to load pending sync:', error);
    }
  };

  const syncPendingData = async () => {
    if (!online || syncing || pendingSync.length === 0) return;

    setSyncing(true);
    const successful = [];
    const failed = [];

    for (const item of pendingSync) {
      try {
        // Attempt to sync each item
        await syncItem(item);
        successful.push(item);
      } catch (error) {
        console.error('Sync failed for item:', item, error);
        failed.push(item);
      }
    }

    // Update pending sync list
    const remaining = pendingSync.filter(item => 
      !successful.some(s => s.id === item.id)
    );
    
    localStorage.setItem('pendingSync', JSON.stringify(remaining));
    setPendingSync(remaining);
    setSyncing(false);

    if (successful.length > 0) {
      toast.success(`✅ ${successful.length} Einträge synchronisiert`);
    }
    if (failed.length > 0) {
      toast.error(`❌ ${failed.length} Einträge fehlgeschlagen`);
    }
  };

  const syncItem = async (item) => {
    // Implement actual sync logic based on item type
    const { type, data, timestamp } = item;
    
    // Import base44Client dynamically
    const { base44 } = await import('@/api/base44Client');

    switch (type) {
      case 'task':
        await base44.entities.Task.create(data);
        break;
      case 'timeEntry':
        await base44.entities.TimeEntry.create(data);
        break;
      case 'meterReading':
        await base44.entities.MeterReading.create(data);
        break;
      default:
        throw new Error(`Unknown sync type: ${type}`);
    }
  };

  if (online && pendingSync.length === 0) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50">
      <Card className={`shadow-xl ${online ? 'bg-white' : 'bg-yellow-50 border-yellow-400'}`}>
        <div className="px-4 py-3 flex items-center gap-3">
          {online ? (
            <Wifi className="w-5 h-5 text-green-600" />
          ) : (
            <WifiOff className="w-5 h-5 text-yellow-600" />
          )}
          
          <div className="flex-1">
            <p className="font-medium text-sm">
              {online ? '🟢 Online' : '🟡 Offline-Modus'}
            </p>
            {pendingSync.length > 0 && (
              <p className="text-xs text-gray-600">
                {pendingSync.length} Einträge warten auf Sync
              </p>
            )}
          </div>

          {online && pendingSync.length > 0 && (
            <Button
              size="sm"
              onClick={syncPendingData}
              disabled={syncing}
              className="bg-indigo-600"
            >
              {syncing ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

// Helper function to add items to offline queue
export const addToOfflineQueue = (type, data) => {
  try {
    const pending = JSON.parse(localStorage.getItem('pendingSync') || '[]');
    pending.push({
      id: Date.now().toString(),
      type,
      data,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem('pendingSync', JSON.stringify(pending));
    toast.success('💾 Offline gespeichert - wird später synchronisiert');
  } catch (error) {
    console.error('Failed to add to offline queue:', error);
    toast.error('Fehler beim Offline-Speichern');
  }
};