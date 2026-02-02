import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
    WifiOff, 
    Wifi, 
    RefreshCw, 
    Clock, 
    CheckCircle2,
    AlertCircle,
    ChevronDown,
    ChevronUp
} from 'lucide-react';
import { useEnhancedOfflineAssets } from '../hooks/useEnhancedOfflineAssets';
import { useOrg } from '../contexts/OrgContext';
import { format } from 'date-fns';

export default function OfflineSyncIndicator() {
    const { selectedOrgId } = useOrg();
    const { 
        isOnline, 
        syncing, 
        pendingCount, 
        getPendingChanges, 
        syncPendingChanges,
        getLastSyncTime 
    } = useEnhancedOfflineAssets(selectedOrgId);
    
    const [expanded, setExpanded] = useState(false);
    const pendingChanges = getPendingChanges();
    const lastSync = getLastSyncTime();

    const getChangeLabel = (type) => {
        const labels = {
            'maintenance_create': 'Wartung erfassen',
            'maintenance_update': 'Wartung aktualisieren',
            'maintenance_delete': 'Wartung löschen',
            'status_update': 'Status ändern',
            'location_update': 'Standort ändern',
            'assignment': 'Zuweisung'
        };
        return labels[type] || type;
    };

    if (isOnline && pendingCount === 0) {
        return (
            <div className="fixed bottom-24 left-4 right-4 z-40 md:left-auto md:right-4 md:bottom-4 md:max-w-xs">
                <Card className="bg-green-50 border-green-200">
                    <CardContent className="p-3 flex items-center gap-2">
                        <Wifi className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-green-800 flex-1">Online</span>
                        {lastSync && (
                            <span className="text-xs text-green-600">
                                {format(new Date(lastSync), 'HH:mm')}
                            </span>
                        )}
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="fixed bottom-24 left-4 right-4 z-40 md:left-auto md:right-4 md:bottom-4 md:max-w-md">
            <Card className={`${!isOnline ? 'bg-orange-50 border-orange-200' : 'bg-blue-50 border-blue-200'}`}>
                <CardContent className="p-3">
                    <div className="flex items-center gap-3">
                        {!isOnline ? (
                            <WifiOff className="w-5 h-5 text-orange-600" />
                        ) : syncing ? (
                            <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />
                        ) : (
                            <Clock className="w-5 h-5 text-blue-600" />
                        )}
                        
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <span className={`text-sm font-medium ${!isOnline ? 'text-orange-800' : 'text-blue-800'}`}>
                                    {!isOnline ? 'Offline-Modus' : syncing ? 'Synchronisiere...' : 'Ausstehend'}
                                </span>
                                {pendingCount > 0 && (
                                    <Badge className="bg-orange-600 text-white text-xs">
                                        {pendingCount}
                                    </Badge>
                                )}
                            </div>
                            <p className={`text-xs mt-0.5 ${!isOnline ? 'text-orange-600' : 'text-blue-600'}`}>
                                {!isOnline 
                                    ? 'Änderungen werden lokal gespeichert'
                                    : syncing 
                                        ? 'Änderungen werden synchronisiert'
                                        : 'Bereit zum Synchronisieren'
                                }
                            </p>
                        </div>

                        {isOnline && pendingCount > 0 && !syncing && (
                            <Button 
                                size="sm" 
                                onClick={syncPendingChanges}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                Jetzt sync
                            </Button>
                        )}

                        {pendingCount > 0 && (
                            <button 
                                onClick={() => setExpanded(!expanded)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                        )}
                    </div>

                    {expanded && pendingCount > 0 && (
                        <div className="mt-3 space-y-2 border-t pt-3">
                            <div className="text-xs font-semibold text-gray-700 mb-2">
                                Ausstehende Änderungen:
                            </div>
                            {pendingChanges.slice(0, 5).map((change, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-xs">
                                    <Clock className="w-3 h-3 text-gray-400" />
                                    <span className="flex-1 text-gray-700">
                                        {getChangeLabel(change.type)}
                                    </span>
                                    <span className="text-gray-500">
                                        {format(new Date(change.timestamp), 'HH:mm')}
                                    </span>
                                </div>
                            ))}
                            {pendingChanges.length > 5 && (
                                <div className="text-xs text-gray-500 text-center">
                                    ... und {pendingChanges.length - 5} weitere
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}