import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

const STORAGE_KEYS = {
    ASSETS: 'offline_assets',
    PENDING_MAINTENANCE: 'offline_pending_maintenance',
    LAST_SYNC: 'offline_assets_last_sync'
};

export function useOfflineAssets(orgId) {
    const queryClient = useQueryClient();
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [pendingCount, setPendingCount] = useState(0);

    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            syncPendingActions();
        };
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        // Load pending count
        loadPendingCount();

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    const loadPendingCount = () => {
        try {
            const pending = JSON.parse(localStorage.getItem(STORAGE_KEYS.PENDING_MAINTENANCE) || '[]');
            setPendingCount(pending.length);
        } catch (error) {
            console.error('Error loading pending count:', error);
        }
    };

    // Cache assets for offline use
    const cacheAssets = (assets) => {
        try {
            localStorage.setItem(STORAGE_KEYS.ASSETS, JSON.stringify(assets));
            localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
        } catch (error) {
            console.error('Error caching assets:', error);
        }
    };

    // Get cached assets
    const getCachedAssets = () => {
        try {
            const cached = localStorage.getItem(STORAGE_KEYS.ASSETS);
            return cached ? JSON.parse(cached) : [];
        } catch (error) {
            console.error('Error reading cached assets:', error);
            return [];
        }
    };

    // Queue maintenance action for later sync
    const queueMaintenance = (maintenanceData) => {
        try {
            const pending = JSON.parse(localStorage.getItem(STORAGE_KEYS.PENDING_MAINTENANCE) || '[]');
            pending.push({
                ...maintenanceData,
                queued_at: new Date().toISOString(),
                id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            });
            localStorage.setItem(STORAGE_KEYS.PENDING_MAINTENANCE, JSON.stringify(pending));
            setPendingCount(pending.length);
            toast.info('Wartung zur Synchronisation vorgemerkt');
        } catch (error) {
            console.error('Error queuing maintenance:', error);
            toast.error('Fehler beim Vormerken der Wartung');
        }
    };

    // Sync pending maintenance actions
    const syncPendingActions = async () => {
        try {
            const pending = JSON.parse(localStorage.getItem(STORAGE_KEYS.PENDING_MAINTENANCE) || '[]');
            
            if (pending.length === 0) return;

            toast.info(`Synchronisiere ${pending.length} ausstehende Wartung(en)...`);

            const results = await Promise.allSettled(
                pending.map(async (maintenance) => {
                    const { id, queued_at, ...data } = maintenance;
                    
                    // Create maintenance record
                    await base44.entities.AssetMaintenance.create(data);
                    
                    // Update asset
                    await base44.entities.Asset.update(data.asset_id, {
                        condition: data.condition_after,
                        last_maintenance_date: new Date().toISOString().split('T')[0],
                        next_maintenance_date: data.next_maintenance_date || null,
                        status: 'available'
                    });
                })
            );

            const successful = results.filter(r => r.status === 'fulfilled').length;
            const failed = results.filter(r => r.status === 'rejected').length;

            if (successful > 0) {
                toast.success(`${successful} Wartung(en) erfolgreich synchronisiert`);
            }
            if (failed > 0) {
                toast.error(`${failed} Wartung(en) konnten nicht synchronisiert werden`);
            }

            // Remove successfully synced items
            const failedItems = pending.filter((_, index) => results[index].status === 'rejected');
            localStorage.setItem(STORAGE_KEYS.PENDING_MAINTENANCE, JSON.stringify(failedItems));
            setPendingCount(failedItems.length);

            // Refresh asset data
            queryClient.invalidateQueries({ queryKey: ['assets'] });

        } catch (error) {
            console.error('Error syncing pending actions:', error);
            toast.error('Synchronisation fehlgeschlagen');
        }
    };

    // Manual sync trigger
    const triggerSync = () => {
        if (!isOnline) {
            toast.error('Keine Internetverbindung');
            return;
        }
        syncPendingActions();
    };

    return {
        isOnline,
        pendingCount,
        cacheAssets,
        getCachedAssets,
        queueMaintenance,
        triggerSync
    };
}