/**
 * Offline Synchronisierungs-Service
 * Speichert Daten lokal und synchronisiert sie mit dem Server
 */
export const offlineSync = {
    /**
     * Speichere einen ausstehenden Eintrag lokal
     */
    async queueEntry(entity, data) {
        try {
            const queue = await this.getQueue();
            const entry = {
                id: Date.now(),
                entity,
                data,
                timestamp: new Date().toISOString(),
                synced: false
            };
            queue.push(entry);
            await this.saveQueue(queue);
            return entry;
        } catch (error) {
            console.error('Error queueing entry:', error);
            throw error;
        }
    },

    /**
     * Hole die Warteschlange
     */
    async getQueue() {
        try {
            const stored = localStorage.getItem('sync_queue');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error reading queue:', error);
            return [];
        }
    },

    /**
     * Speichere die Warteschlange
     */
    async saveQueue(queue) {
        try {
            localStorage.setItem('sync_queue', JSON.stringify(queue));
        } catch (error) {
            console.error('Error saving queue:', error);
            throw error;
        }
    },

    /**
     * Synchronisiere ausstehende Einträge mit Supabase
     */
    async syncPending(supabaseClient) {
        try {
            const queue = await this.getQueue();
            const unsynced = queue.filter(entry => !entry.synced);

            for (const entry of unsynced) {
                try {
                    switch (entry.entity) {
                        case 'time_entry':
                            await supabaseClient
                                .from('time_entries')
                                .insert([entry.data]);
                            break;

                        case 'task_photo':
                            await supabaseClient
                                .from('task_photos')
                                .insert([entry.data]);
                            break;

                        case 'material':
                            await supabaseClient
                                .from('task_materials')
                                .insert([entry.data]);
                            break;

                        case 'inspection':
                            await supabaseClient
                                .from('inspections')
                                .insert([entry.data]);
                            break;

                        case 'winter_service':
                            await supabaseClient
                                .from('winter_service_entries')
                                .insert([entry.data]);
                            break;

                        default:
                            console.warn(`Unknown entity type: ${entry.entity}`);
                    }

                    // Markiere als synchronisiert
                    entry.synced = true;
                    entry.syncedAt = new Date().toISOString();
                } catch (error) {
                    console.error(`Error syncing ${entry.entity}:`, error);
                    entry.lastError = error.message;
                    entry.lastAttempt = new Date().toISOString();
                }
            }

            // Lösche synchronisierte Einträge, behalte fehlerhafte für Retry
            const updatedQueue = queue.filter(entry => !entry.synced);
            await this.saveQueue(updatedQueue);

            return {
                synced: queue.filter(e => e.synced).length,
                failed: queue.filter(e => !e.synced && e.lastError).length
            };
        } catch (error) {
            console.error('Error syncing:', error);
            throw error;
        }
    },

    /**
     * Hole den letzten Synchronisierungs-Zeitstempel
     */
    async getLastSyncTime() {
        try {
            const timestamp = localStorage.getItem('last_sync_time');
            return timestamp ? new Date(timestamp) : null;
        } catch (error) {
            console.error('Error getting sync time:', error);
            return null;
        }
    },

    /**
     * Speichere Synchronisierungs-Zeitstempel
     */
    async setLastSyncTime() {
        try {
            localStorage.setItem('last_sync_time', new Date().toISOString());
        } catch (error) {
            console.error('Error setting sync time:', error);
        }
    },

    /**
     * Leere die komplette Warteschlange
     */
    async clearQueue() {
        try {
            localStorage.removeItem('sync_queue');
            localStorage.removeItem('last_sync_time');
        } catch (error) {
            console.error('Error clearing queue:', error);
        }
    },

    /**
     * Hole Warteschlangen-Status
     */
    async getQueueStatus() {
        try {
            const queue = await this.getQueue();
            const synced = queue.filter(e => e.synced).length;
            const failed = queue.filter(e => !e.synced && e.lastError).length;
            const pending = queue.filter(e => !e.synced && !e.lastError).length;

            return {
                total: queue.length,
                synced,
                failed,
                pending,
                lastSync: await this.getLastSyncTime()
            };
        } catch (error) {
            console.error('Error getting status:', error);
            return null;
        }
    }
};

export default offlineSync;