import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { WifiOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function OfflineDataManager() {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [syncPending, setSyncPending] = useState(false);
    const queryClient = useQueryClient();

    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            toast.success('Verbindung wiederhergestellt');
            syncOfflineData();
        };

        const handleOffline = () => {
            setIsOnline(false);
            toast.error('Keine Internetverbindung');
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        // Daten für Offline-Nutzung vorladen
        preloadOfflineData();

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    const preloadOfflineData = async () => {
        if (!isOnline) return;

        try {
            // Kritische Daten für Offline-Zugriff cachen
            const criticalData = await Promise.all([
                queryClient.prefetchQuery({
                    queryKey: ['tasks'],
                    queryFn: () => base44.entities.Task.list('-updated_date', 100)
                }),
                queryClient.prefetchQuery({
                    queryKey: ['projects'],
                    queryFn: () => base44.entities.Project.list()
                }),
                queryClient.prefetchQuery({
                    queryKey: ['teams'],
                    queryFn: () => base44.entities.Team.list()
                })
            ]);

            // In IndexedDB speichern
            if ('indexedDB' in window) {
                const db = await openOfflineDB();
                await saveToOfflineDB(db, 'tasks', queryClient.getQueryData(['tasks']));
                await saveToOfflineDB(db, 'projects', queryClient.getQueryData(['projects']));
                await saveToOfflineDB(db, 'teams', queryClient.getQueryData(['teams']));
            }
        } catch (error) {
            console.error('Fehler beim Vorladen von Offline-Daten:', error);
        }
    };

    const syncOfflineData = async () => {
        setSyncPending(true);
        try {
            // Background Sync API wenn verfügbar
            if ('serviceWorker' in navigator && 'sync' in ServiceWorkerRegistration.prototype) {
                const registration = await navigator.serviceWorker.ready;
                await registration.sync.register('sync-tasks');
            }

            // Alle Queries invalidieren und neu laden
            await queryClient.invalidateQueries();
            toast.success('Daten synchronisiert');
        } catch (error) {
            console.error('Sync-Fehler:', error);
            toast.error('Synchronisierung fehlgeschlagen');
        } finally {
            setSyncPending(false);
        }
    };

    const openOfflineDB = () => {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('HausmeisterProOffline', 1);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains('tasks')) {
                    db.createObjectStore('tasks');
                }
                if (!db.objectStoreNames.contains('projects')) {
                    db.createObjectStore('projects');
                }
                if (!db.objectStoreNames.contains('teams')) {
                    db.createObjectStore('teams');
                }
            };
        });
    };

    const saveToOfflineDB = (db, storeName, data) => {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(data, 'cache');
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve();
        });
    };

    if (isOnline && !syncPending) return null;

    return (
        <div className="fixed top-20 right-4 z-40">
            {!isOnline && (
                <div className="bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
                    <WifiOff className="w-4 h-4" />
                    <span className="text-sm font-medium">Offline-Modus</span>
                </div>
            )}
            {syncPending && (
                <div className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span className="text-sm font-medium">Synchronisierung...</span>
                </div>
            )}
        </div>
    );
}