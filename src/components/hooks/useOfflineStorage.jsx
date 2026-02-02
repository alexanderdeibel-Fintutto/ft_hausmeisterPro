/**
 * React Hook for Offline Storage
 * Provides easy access to offline storage with React state management
 */

import { useState, useEffect, useCallback } from 'react';
import offlineStorage, { STORES } from '../services/offline-storage';
import syncQueue from '../services/sync-queue';

export function useOfflineStorage() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState(syncQueue.getQueueStatus());

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Listen to sync queue updates
    const unsubscribe = syncQueue.addListener((event) => {
      setSyncStatus(syncQueue.getQueueStatus());
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribe();
    };
  }, []);

  return {
    isOnline,
    syncStatus,
    storage: offlineStorage,
    queue: syncQueue
  };
}

export function useOfflineTasks(orgId) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isOnline, storage, queue } = useOfflineStorage();

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      const cachedTasks = await storage.getCachedTasks(orgId);
      setTasks(cachedTasks);
    } catch (error) {
      console.error('Error loading offline tasks:', error);
    } finally {
      setLoading(false);
    }
  }, [orgId, storage]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const updateTaskStatus = async (taskId, status, completedBy) => {
    // Update local cache immediately
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      const updatedTask = { 
        ...task, 
        status,
        ...(status === 'completed' ? {
          completed_at: new Date().toISOString(),
          completed_by: completedBy
        } : {})
      };
      
      await storage.put(STORES.TASKS, updatedTask);
      setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
    }

    // Add to sync queue
    await queue.addToQueue({
      type: 'task_status_update',
      data: {
        taskId,
        status,
        completedBy: completedBy,
        completedAt: new Date().toISOString()
      }
    });
  };

  return {
    tasks,
    loading,
    isOnline,
    updateTaskStatus,
    refresh: loadTasks
  };
}

export function useOfflineTimeEntry(userId, taskId) {
  const { queue } = useOfflineStorage();

  const createTimeEntry = async (entryData) => {
    const localId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Store locally
    await offlineStorage.put(STORES.TIME_ENTRIES, {
      id: localId,
      ...entryData,
      is_synced: false
    });

    // Add to sync queue
    await queue.addToQueue({
      type: 'time_entry',
      data: {
        localId,
        ...entryData
      }
    });

    return localId;
  };

  return { createTimeEntry };
}

export function useOfflinePhoto() {
  const { queue } = useOfflineStorage();

  const savePhoto = async (taskId, photoBlob, caption = '') => {
    const localId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const takenAt = new Date().toISOString();

    // Convert blob to base64 for local storage
    const reader = new FileReader();
    const base64Promise = new Promise((resolve) => {
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(photoBlob);
    });
    const base64Data = await base64Promise;

    // Store locally
    await offlineStorage.put(STORES.PHOTOS, {
      id: localId,
      task_id: taskId,
      photo_data: base64Data,
      caption,
      taken_at: takenAt,
      is_synced: false
    });

    // Add to sync queue
    await queue.addToQueue({
      type: 'photo_upload',
      data: {
        localId,
        taskId,
        photoBlob,
        caption,
        takenAt
      }
    });

    return localId;
  };

  const getPhotos = async (taskId) => {
    return await offlineStorage.getAll(STORES.PHOTOS, 'task_id', taskId);
  };

  return { savePhoto, getPhotos };
}

export default useOfflineStorage;