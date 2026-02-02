/**
 * Sync Queue Service
 * Manages offline operations queue and background sync
 */

import offlineStorage, { STORES } from './offline-storage';
import { supabase } from './supabase';
import { base44 } from '@/api/base44Client';

const QUEUE_STORE = 'sync_queue';

class SyncQueue {
  constructor() {
    this.syncing = false;
    this.listeners = [];
    this.initQueue();
  }

  async initQueue() {
    // Queue wird in IndexedDB im METADATA store gespeichert
    const queue = await offlineStorage.getMetadata(QUEUE_STORE) || [];
    this.queue = queue;
  }

  async saveQueue() {
    await offlineStorage.setMetadata(QUEUE_STORE, this.queue);
  }

  // Add operation to queue
  async addToQueue(operation) {
    const queueItem = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      status: 'pending',
      retries: 0,
      ...operation
    };

    this.queue.push(queueItem);
    await this.saveQueue();
    this.notifyListeners({ type: 'queue_updated', queue: this.queue });

    // Try to sync immediately if online
    if (navigator.onLine) {
      this.processQueue();
    }

    return queueItem.id;
  }

  // Process queue
  async processQueue() {
    if (this.syncing || !navigator.onLine) {
      return;
    }

    this.syncing = true;
    this.notifyListeners({ type: 'sync_started' });

    const pendingItems = this.queue.filter(item => item.status === 'pending');

    for (const item of pendingItems) {
      try {
        await this.processItem(item);
        
        // Mark as completed
        item.status = 'completed';
        item.completedAt = new Date().toISOString();
      } catch (error) {
        console.error('Sync error:', error);
        
        item.retries = (item.retries || 0) + 1;
        item.lastError = error.message;
        
        // Mark as failed after 3 retries
        if (item.retries >= 3) {
          item.status = 'failed';
        }
      }
    }

    // Remove completed items
    this.queue = this.queue.filter(item => item.status !== 'completed');
    await this.saveQueue();

    this.syncing = false;
    this.notifyListeners({ 
      type: 'sync_completed', 
      queue: this.queue,
      hasErrors: this.queue.some(item => item.status === 'failed')
    });
  }

  async processItem(item) {
    switch (item.type) {
      case 'task_status_update':
        return await this.syncTaskStatus(item);
      
      case 'time_entry':
        return await this.syncTimeEntry(item);
      
      case 'photo_upload':
        return await this.syncPhoto(item);
      
      case 'meter_reading':
        return await this.syncMeterReading(item);
      
      case 'winter_log':
        return await this.syncWinterLog(item);
      
      case 'material_usage':
        return await this.syncMaterialUsage(item);
      
      default:
        throw new Error(`Unknown operation type: ${item.type}`);
    }
  }

  // Sync handlers
  async syncTaskStatus(item) {
    const { taskId, status, completedBy, completedAt } = item.data;
    
    const updateData = { status };
    if (status === 'completed') {
      updateData.completed_at = completedAt;
      updateData.completed_by = completedBy;
    }

    const { error } = await supabase
      .from('maintenance_tasks')
      .update(updateData)
      .eq('id', taskId);

    if (error) throw error;

    // Update cached task
    const cachedTask = await offlineStorage.getCachedTask(taskId);
    if (cachedTask) {
      await offlineStorage.put(STORES.TASKS, { ...cachedTask, ...updateData });
    }
  }

  async syncTimeEntry(item) {
    const { localId, ...entryData } = item.data;

    const { data, error } = await supabase
      .from('time_entries')
      .insert([entryData])
      .select()
      .single();

    if (error) throw error;

    // Update local entry with server ID
    await offlineStorage.delete(STORES.TIME_ENTRIES, localId);
    await offlineStorage.put(STORES.TIME_ENTRIES, { 
      ...data, 
      is_synced: true 
    });
  }

  async syncPhoto(item) {
    const { localId, taskId, photoBlob, caption, takenAt } = item.data;

    // Upload photo to storage
    const fileName = `task_${taskId}_${Date.now()}.jpg`;
    const { data: uploadData } = await base44.integrations.Core.UploadFile({
      file: photoBlob
    });

    if (!uploadData?.file_url) throw new Error('Photo upload failed');

    // Save to database
    const { data, error } = await supabase
      .from('task_photos')
      .insert([{
        task_id: taskId,
        photo_url: uploadData.file_url,
        caption: caption,
        taken_at: takenAt
      }])
      .select()
      .single();

    if (error) throw error;

    // Update local photo
    await offlineStorage.delete(STORES.PHOTOS, localId);
    await offlineStorage.put(STORES.PHOTOS, { 
      ...data, 
      is_synced: true 
    });
  }

  async syncMeterReading(item) {
    const { localId, ...readingData } = item.data;

    const { data, error } = await supabase
      .from('meter_readings')
      .insert([readingData])
      .select()
      .single();

    if (error) throw error;

    await offlineStorage.delete(STORES.METER_READINGS, localId);
    await offlineStorage.put(STORES.METER_READINGS, { 
      ...data, 
      is_synced: true 
    });
  }

  async syncWinterLog(item) {
    const { localId, ...logData } = item.data;

    const { data, error } = await supabase
      .from('winter_service_logs')
      .insert([logData])
      .select()
      .single();

    if (error) throw error;

    await offlineStorage.delete(STORES.WINTER_LOGS, localId);
    await offlineStorage.put(STORES.WINTER_LOGS, { 
      ...data, 
      is_synced: true 
    });
  }

  async syncMaterialUsage(item) {
    const { localId, ...materialData } = item.data;

    const { data, error } = await supabase
      .from('materials_used')
      .insert([materialData])
      .select()
      .single();

    if (error) throw error;

    await offlineStorage.delete(STORES.MATERIALS, localId);
    await offlineStorage.put(STORES.MATERIALS, { 
      ...data, 
      is_synced: true 
    });
  }

  // Listeners
  addListener(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  notifyListeners(event) {
    this.listeners.forEach(listener => listener(event));
  }

  // Status
  getQueueStatus() {
    return {
      total: this.queue.length,
      pending: this.queue.filter(i => i.status === 'pending').length,
      failed: this.queue.filter(i => i.status === 'failed').length,
      syncing: this.syncing
    };
  }

  // Clear failed items
  async clearFailedItems() {
    this.queue = this.queue.filter(item => item.status !== 'failed');
    await this.saveQueue();
    this.notifyListeners({ type: 'queue_updated', queue: this.queue });
  }

  // Retry failed items
  async retryFailedItems() {
    this.queue.forEach(item => {
      if (item.status === 'failed') {
        item.status = 'pending';
        item.retries = 0;
        delete item.lastError;
      }
    });
    await this.saveQueue();
    this.processQueue();
  }
}

// Singleton instance
const syncQueue = new SyncQueue();

// Auto-sync on network reconnect
window.addEventListener('online', () => {
  console.log('Network online - processing sync queue');
  syncQueue.processQueue();
});

export default syncQueue;