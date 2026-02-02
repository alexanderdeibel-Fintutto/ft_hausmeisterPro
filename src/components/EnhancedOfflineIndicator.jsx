import React from 'react';
import { WifiOff, Wifi, RefreshCw, Clock, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEnhancedOfflineAssets } from './hooks/useEnhancedOfflineAssets';
import { Progress } from '@/components/ui/progress';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

export default function EnhancedOfflineIndicator() {
    const { isOnline, syncStatus, pendingChanges, syncAllPendingChanges, getLastSyncTime } = useEnhancedOfflineAssets();
    const lastSync = getLastSyncTime();

    // Show sync progress
    if (syncStatus?.syncing) {
        const percentage = syncStatus.total > 0 ? (syncStatus.progress / syncStatus.total) * 100 : 0;
        return (
            <div className="fixed top-0 left-0 right-0 bg-blue-500 text-white px-4 py-3 z-50 shadow-lg">
                <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
                    <div className="flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span className="text-sm font-medium">
                            Synchronisiere {syncStatus.progress} von {syncStatus.total} Änderungen...
                        </span>
                    </div>
                    <div className="flex-1 max-w-xs">
                        <Progress value={percentage} className="h-2 bg-blue-300" />
                    </div>
                </div>
            </div>
        );
    }

    // Show offline status
    if (!isOnline) {
        return (
            <div className="fixed top-0 left-0 right-0 bg-yellow-500 text-white px-4 py-3 z-50 shadow-lg">
                <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
                    <div className="flex items-center gap-2">
                        <WifiOff className="w-4 h-4" />
                        <span className="text-sm font-medium">Offline-Modus</span>
                        {pendingChanges > 0 && (
                            <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                                {pendingChanges} Änderung(en) ausstehend
                            </span>
                        )}
                    </div>
                    {lastSync && (
                        <div className="flex items-center gap-1 text-xs">
                            <Clock className="w-3 h-3" />
                            Letzte Sync: {formatDistanceToNow(new Date(lastSync), { addSuffix: true, locale: de })}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Show pending changes when online
    if (pendingChanges > 0) {
        return (
            <div className="fixed top-0 left-0 right-0 bg-orange-500 text-white px-4 py-3 z-50 shadow-lg">
                <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
                    <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">
                            {pendingChanges} nicht synchronisierte Änderung(en)
                        </span>
                    </div>
                    <Button 
                        size="sm" 
                        variant="secondary"
                        onClick={syncAllPendingChanges}
                        className="bg-white text-orange-600 hover:bg-white/90"
                    >
                        <RefreshCw className="w-3 h-3 mr-1" />
                        Jetzt synchronisieren
                    </Button>
                </div>
            </div>
        );
    }

    // Show success indicator briefly when just synced
    return null;
}