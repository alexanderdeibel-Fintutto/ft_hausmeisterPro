import { useState, useCallback, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { toast } from 'sonner';

const SYNC_QUEUE_KEY = 'hausmeister_sync_queue';
const MAX_RETRIES = 3;
const RETRY_DELAY = 5000;

export function useOfflineSyncManager() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState({ completed: 0, total: 0 });
  const [pendingItems, setPendingItems] = useState(0);

  // Add item to sync queue
  const addToQueue = useCallback((item) => {
    try {
      const queue = JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]');
      const queueItem = {
        id: `${Date.now()}_${Math.random()}`,
        type: item.type, // 'cost', 'task', 'photo', 'location'
        data: item.data,
        timestamp: new Date().toISOString(),
        retries: 0,
        status: 'pending'
      };
      
      queue.push(queueItem);
      localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
      setPendingItems(queue.length);
      
      return queueItem.id;
    } catch (error) {
      console.error('Error adding to queue:', error);
    }
  }, []);

  // Get pending items count
  const getPendingCount = useCallback(() => {
    try {
      const queue = JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]');
      const pendingCount = queue.filter(item => item.status === 'pending').length;
      setPendingItems(pendingCount);
      return pendingCount;
    } catch (error) {
      return 0;
    }
  }, []);

  // Sync specific item type
  const syncItemType = async (type) => {
    try {
      const queue = JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]');
      const itemsToSync = queue.filter(item => item.type === type && item.status === 'pending' && item.retries < MAX_RETRIES);
      
      const total = itemsToSync.length;
      setSyncProgress({ completed: 0, total });

      for (let i = 0; i < itemsToSync.length; i++) {
        const item = itemsToSync[i];
        
        try {
          let success = false;
          
          if (type === 'cost') {
            const { error } = await supabase
              .from('cost_entries')
              .insert(item.data);
            success = !error;
          } else if (type === 'task') {
            const { error } = await supabase
              .from('maintenance_tasks')
              .update(item.data)
              .eq('id', item.data.id);
            success = !error;
          } else if (type === 'photo') {
            const { error } = await supabase
              .from('cost_photos')
              .insert(item.data);
            success = !error;
          } else if (type === 'location') {
            const { error } = await supabase
              .from('task_locations')
              .insert(item.data);
            success = !error;
          }

          if (success) {
            item.status = 'synced';
          } else {
            item.retries += 1;
            if (item.retries >= MAX_RETRIES) {
              item.status = 'failed';
            }
          }
        } catch (error) {
          console.error(`Error syncing ${type}:`, error);
          item.retries += 1;
          if (item.retries >= MAX_RETRIES) {
            item.status = 'failed';
          }
        }

        setSyncProgress({ completed: i + 1, total });
      }

      // Update queue
      localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
      getPendingCount();
    } catch (error) {
      console.error('Error in syncItemType:', error);
    }
  };

  // Full sync
  const performFullSync = useCallback(async () => {
    if (isSyncing) return;

    try {
      setIsSyncing(true);
      const queue = JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]');
      const itemsToSync = queue.filter(item => item.status === 'pending' && item.retries < MAX_RETRIES);

      if (itemsToSync.length === 0) {
        setIsSyncing(false);
        return;
      }

      const types = ['cost', 'task', 'location', 'photo'];
      let totalProcessed = 0;
      const total = itemsToSync.length;

      for (const type of types) {
        const itemsOfType = itemsToSync.filter(item => item.type === type);
        
        for (const item of itemsOfType) {
          try {
            let success = false;

            if (type === 'cost') {
              const { error } = await supabase
                .from('cost_entries')
                .insert(item.data);
              success = !error;
            } else if (type === 'task') {
              const { error } = await supabase
                .from('maintenance_tasks')
                .update(item.data)
                .eq('id', item.data.id);
              success = !error;
            } else if (type === 'photo') {
              const { error } = await supabase
                .from('cost_photos')
                .insert(item.data);
              success = !error;
            } else if (type === 'location') {
              const { error } = await supabase
                .from('task_locations')
                .insert(item.data);
              success = !error;
            }

            if (success) {
              item.status = 'synced';
            } else {
              item.retries += 1;
            }
          } catch (error) {
            console.error(`Sync error:`, error);
            item.retries += 1;
          }

          totalProcessed++;
          setSyncProgress({ completed: totalProcessed, total });
        }
      }

      localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
      const failedCount = queue.filter(item => item.status === 'failed').length;
      
      if (failedCount === 0) {
        toast.success(`${totalProcessed} Einträge synchronisiert!`);
      } else {
        toast.warning(`${totalProcessed - failedCount} von ${totalProcessed} synchronisiert. ${failedCount} fehlgeschlagen.`);
      }

      getPendingCount();
    } catch (error) {
      console.error('Error in performFullSync:', error);
      toast.error('Synchronisierungsfehler');
    } finally {
      setIsSyncing(false);
      setSyncProgress({ completed: 0, total: 0 });
    }
  }, [isSyncing, getPendingCount]);

  // Auto-sync on online/offline
  useEffect(() => {
    const handleOnline = () => {
      toast.success('Verbindung wiederhergestellt - Synchronisiere...');
      performFullSync();
    };

    window.addEventListener('online', handleOnline);
    getPendingCount();

    return () => window.removeEventListener('online', handleOnline);
  }, [performFullSync, getPendingCount]);

  return {
    addToQueue,
    performFullSync,
    syncItemType,
    getPendingCount,
    isSyncing,
    syncProgress,
    pendingItems
  };
}