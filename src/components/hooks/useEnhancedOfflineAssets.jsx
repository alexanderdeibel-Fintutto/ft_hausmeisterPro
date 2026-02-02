import { useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

const STORAGE_KEYS = {
    ASSETS: 'offline_assets_v2',
    MAINTENANCE: 'offline_maintenance_v2',
    HISTORY: 'offline_history_v2',
    PENDING_CHANGES: 'offline_pending_changes_v2',
    LAST_SYNC: 'offline_last_sync_v2',
    SYNC_STATUS: 'offline_sync_status_v2'
};

export function useEnhancedOfflineAssets(orgId) {
    const queryClient = useQueryClient();
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [syncStatus, setSyncStatus] = useState({ syncing: false, progress: 0, total: 0 });
    const [pendingChanges, setPendingChanges] = useState([]);

    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            syncAllPendingChanges();
        };
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        loadPendingChanges();

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    const loadPendingChanges = useCallback(() => {
        try {
            const pending = JSON.parse(localStorage.getItem(STORAGE_KEYS.PENDING_CHANGES) || '[]');
            setPendingChanges(pending);
        } catch (error) {
            console.error('Error loading pending changes:', error);
        }
    }, []);

    const cacheAllData = useCallback((assets, maintenance, history) => {
        try {
            if (assets) localStorage.setItem(STORAGE_KEYS.ASSETS, JSON.stringify(assets));
            if (maintenance) localStorage.setItem(STORAGE_KEYS.MAINTENANCE, JSON.stringify(maintenance));
            if (history) localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
            localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
        } catch (error) {
            console.error('Error caching data:', error);
            if (error.name === 'QuotaExceededError') {
                toast.error('Speicher voll - alte Offline-Daten werden gelöscht');
                clearOldCache();
            }
        }
    }, []);

    const getCachedData = useCallback((key) => {
        try {
            const cached = localStorage.getItem(STORAGE_KEYS[key.toUpperCase()]);
            return cached ? JSON.parse(cached) : [];
        } catch (error) {
            console.error('Error reading cached data:', error);
            return [];
        }
    }, []);

    const queueChange = useCallback((changeType, entityType, data, entityId = null) => {
        try {
            const pending = JSON.parse(localStorage.getItem(STORAGE_KEYS.PENDING_CHANGES) || '[]');
            const change = {
                id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                changeType,
                entityType,
                entityId,
                data,
                timestamp: new Date().toISOString(),
                retryCount: 0
            };
            pending.push(change);
            localStorage.setItem(STORAGE_KEYS.PENDING_CHANGES, JSON.stringify(pending));
            setPendingChanges(pending);
            
            updateLocalCache(changeType, entityType, data, entityId);
            
            toast.info(`Änderung vorgemerkt (${pending.length} ausstehend)`);
        } catch (error) {
            console.error('Error queuing change:', error);
            toast.error('Fehler beim Vormerken der Änderung');
        }
    }, []);

    const updateLocalCache = useCallback((changeType, entityType, data, entityId) => {
        try {
            const storageKey = STORAGE_KEYS[entityType.toUpperCase()] || STORAGE_KEYS.ASSETS;
            const cached = JSON.parse(localStorage.getItem(storageKey) || '[]');
            
            let updated;
            switch (changeType) {
                case 'create':
                    updated = [...cached, { ...data, id: data.id || `temp_${Date.now()}`, _offline: true }];
                    break;
                case 'update':
                    updated = cached.map(item => 
                        item.id === entityId ? { ...item, ...data, _offline: true, _updated: new Date().toISOString() } : item
                    );
                    break;
                case 'delete':
                    updated = cached.filter(item => item.id !== entityId);
                    break;
                default:
                    updated = cached;
            }
            
            localStorage.setItem(storageKey, JSON.stringify(updated));
            queryClient.invalidateQueries({ queryKey: [entityType === 'assets' ? 'assets' : 'maintenance'] });
        } catch (error) {
            console.error('Error updating local cache:', error);
        }
    }, [queryClient]);

    // Helper functions for specific operations
    const queueStatusUpdate = useCallback((assetId, newStatus, userId) => {
        queueChange('update', 'assets', { status: newStatus }, assetId);
        
        queueChange('create', 'history', {
            org_id: orgId,
            asset_id: assetId,
            change_type: 'status_changed',
            field_name: 'status',
            new_value: newStatus,
            changed_by: userId,
            changed_at: new Date().toISOString()
        });
    }, [queueChange, orgId]);

    const queueLocationUpdate = useCallback((assetId, newLocation, userId) => {
        queueChange('update', 'assets', { current_location: newLocation }, assetId);
        
        queueChange('create', 'history', {
            org_id: orgId,
            asset_id: assetId,
            change_type: 'location_changed',
            field_name: 'current_location',
            new_value: newLocation,
            changed_by: userId,
            changed_at: new Date().toISOString()
        });
    }, [queueChange, orgId]);

    const queueAssignment = useCallback((assetId, assignedTo, assignedBy, purpose, location) => {
        queueChange('update', 'assets', { 
            assigned_to: assignedTo, 
            status: 'in_use',
            current_location: location,
            assigned_at: new Date().toISOString()
        }, assetId);
        
        queueChange('create', 'history', {
            org_id: orgId,
            asset_id: assetId,
            change_type: 'assigned',
            description: `Zugewiesen an ${assignedTo}`,
            changed_by: assignedBy,
            changed_at: new Date().toISOString()
        });
    }, [queueChange, orgId]);

    const queueMaintenanceCreate = useCallback((maintenanceData) => {
        queueChange('create', 'maintenance', maintenanceData);
    }, [queueChange]);

    const getPendingChanges = useCallback(() => {
        return pendingChanges;
    }, [pendingChanges]);

    const syncAllPendingChanges = useCallback(async () => {
        if (!isOnline) {
            toast.error('Keine Internetverbindung');
            return;
        }

        try {
            const pending = JSON.parse(localStorage.getItem(STORAGE_KEYS.PENDING_CHANGES) || '[]');
            
            if (pending.length === 0) return;

            setSyncStatus({ syncing: true, progress: 0, total: pending.length });
            toast.info(`Synchronisiere ${pending.length} Änderung(en)...`);

            const results = [];
            let progress = 0;

            for (const change of pending) {
                try {
                    let result;
                    
                    switch (change.changeType) {
                        case 'create':
                            if (change.entityType === 'assets') {
                                result = await base44.entities.Asset.create(change.data);
                            } else if (change.entityType === 'maintenance') {
                                result = await base44.entities.AssetMaintenance.create(change.data);
                            } else if (change.entityType === 'history') {
                                result = await base44.entities.AssetHistory.create(change.data);
                            }
                            break;
                        case 'update':
                            if (change.entityType === 'assets') {
                                result = await base44.entities.Asset.update(change.entityId, change.data);
                            } else if (change.entityType === 'maintenance') {
                                result = await base44.entities.AssetMaintenance.update(change.entityId, change.data);
                            }
                            break;
                        case 'delete':
                            if (change.entityType === 'assets') {
                                await base44.entities.Asset.delete(change.entityId);
                            } else if (change.entityType === 'maintenance') {
                                await base44.entities.AssetMaintenance.delete(change.entityId);
                            }
                            break;
                    }
                    
                    results.push({ status: 'fulfilled', value: result, change });
                } catch (error) {
                    console.error('Error syncing change:', error);
                    results.push({ status: 'rejected', reason: error, change });
                }
                
                progress++;
                setSyncStatus({ syncing: true, progress, total: pending.length });
            }

            const successful = results.filter(r => r.status === 'fulfilled').length;
            const failed = results.filter(r => r.status === 'rejected').length;

            if (successful > 0) {
                toast.success(`${successful} Änderung(en) synchronisiert`);
            }
            if (failed > 0) {
                toast.error(`${failed} Änderung(en) fehlgeschlagen`);
            }

            const failedChanges = results
                .filter(r => r.status === 'rejected')
                .map(r => ({ ...r.change, retryCount: (r.change.retryCount || 0) + 1 }));
            
            localStorage.setItem(STORAGE_KEYS.PENDING_CHANGES, JSON.stringify(failedChanges));
            setPendingChanges(failedChanges);

            queryClient.invalidateQueries({ queryKey: ['assets'] });
            queryClient.invalidateQueries({ queryKey: ['maintenance'] });
            queryClient.invalidateQueries({ queryKey: ['asset-history'] });

            setSyncStatus({ syncing: false, progress: 0, total: 0 });

        } catch (error) {
            console.error('Error syncing pending changes:', error);
            toast.error('Synchronisation fehlgeschlagen');
            setSyncStatus({ syncing: false, progress: 0, total: 0 });
        }
    }, [isOnline, queryClient]);

    const clearOldCache = useCallback(() => {
        try {
            Object.values(STORAGE_KEYS).forEach(key => {
                if (key !== STORAGE_KEYS.PENDING_CHANGES) {
                    localStorage.removeItem(key);
                }
            });
        } catch (error) {
            console.error('Error clearing cache:', error);
        }
    }, []);

    const getLastSyncTime = useCallback(() => {
        try {
            return localStorage.getItem(STORAGE_KEYS.LAST_SYNC);
        } catch (error) {
            return null;
        }
    }, []);

    return {
        isOnline,
        syncing: syncStatus.syncing,
        pendingCount: pendingChanges.length,
        cacheAllData,
        getCachedData,
        queueChange,
        queueStatusUpdate,
        queueLocationUpdate,
        queueAssignment,
        queueMaintenanceCreate,
        getPendingChanges,
        syncAllPendingChanges,
        clearOldCache,
        getLastSyncTime
    };
}