/**
 * Offline Storage Service
 * IndexedDB wrapper for offline-first data management
 */

const DB_NAME = 'hausmeister_offline';
const DB_VERSION = 1;

// Object Stores
const STORES = {
  TASKS: 'tasks',
  TIME_ENTRIES: 'time_entries',
  PHOTOS: 'photos',
  METER_READINGS: 'meter_readings',
  WINTER_LOGS: 'winter_logs',
  MATERIALS: 'materials',
  METADATA: 'metadata'
};

class OfflineStorage {
  constructor() {
    this.db = null;
    this.initPromise = this.init();
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Tasks Store
        if (!db.objectStoreNames.contains(STORES.TASKS)) {
          const taskStore = db.createObjectStore(STORES.TASKS, { keyPath: 'id' });
          taskStore.createIndex('org_id', 'org_id', { unique: false });
          taskStore.createIndex('status', 'status', { unique: false });
          taskStore.createIndex('priority', 'priority', { unique: false });
          taskStore.createIndex('assigned_to', 'assigned_to', { unique: false });
          taskStore.createIndex('cached_at', 'cached_at', { unique: false });
        }

        // Time Entries Store
        if (!db.objectStoreNames.contains(STORES.TIME_ENTRIES)) {
          const timeStore = db.createObjectStore(STORES.TIME_ENTRIES, { keyPath: 'id' });
          timeStore.createIndex('user_id', 'user_id', { unique: false });
          timeStore.createIndex('task_id', 'task_id', { unique: false });
          timeStore.createIndex('date', 'date', { unique: false });
          timeStore.createIndex('is_synced', 'is_synced', { unique: false });
        }

        // Photos Store
        if (!db.objectStoreNames.contains(STORES.PHOTOS)) {
          const photoStore = db.createObjectStore(STORES.PHOTOS, { keyPath: 'id' });
          photoStore.createIndex('task_id', 'task_id', { unique: false });
          photoStore.createIndex('is_synced', 'is_synced', { unique: false });
          photoStore.createIndex('taken_at', 'taken_at', { unique: false });
        }

        // Meter Readings Store
        if (!db.objectStoreNames.contains(STORES.METER_READINGS)) {
          const meterStore = db.createObjectStore(STORES.METER_READINGS, { keyPath: 'id' });
          meterStore.createIndex('building_id', 'building_id', { unique: false });
          meterStore.createIndex('is_synced', 'is_synced', { unique: false });
        }

        // Winter Logs Store
        if (!db.objectStoreNames.contains(STORES.WINTER_LOGS)) {
          const winterStore = db.createObjectStore(STORES.WINTER_LOGS, { keyPath: 'id' });
          winterStore.createIndex('is_synced', 'is_synced', { unique: false });
          winterStore.createIndex('created_at', 'created_at', { unique: false });
        }

        // Materials Store
        if (!db.objectStoreNames.contains(STORES.MATERIALS)) {
          const materialStore = db.createObjectStore(STORES.MATERIALS, { keyPath: 'id' });
          materialStore.createIndex('task_id', 'task_id', { unique: false });
          materialStore.createIndex('is_synced', 'is_synced', { unique: false });
        }

        // Metadata Store (für last_sync timestamps etc.)
        if (!db.objectStoreNames.contains(STORES.METADATA)) {
          db.createObjectStore(STORES.METADATA, { keyPath: 'key' });
        }
      };
    });
  }

  async ensureDB() {
    if (!this.db) {
      await this.initPromise;
    }
    return this.db;
  }

  // Generic CRUD Operations
  async get(storeName, id) {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAll(storeName, indexName = null, indexValue = null) {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      
      let request;
      if (indexName && indexValue !== null) {
        const index = store.index(indexName);
        request = index.getAll(indexValue);
      } else {
        request = store.getAll();
      }

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async put(storeName, data) {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async putMany(storeName, dataArray) {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      
      dataArray.forEach(data => store.put(data));

      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async delete(storeName, id) {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }

  async clear(storeName) {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }

  // Task-specific methods
  async cacheTasks(tasks, orgId) {
    const tasksWithCache = tasks.map(task => ({
      ...task,
      cached_at: new Date().toISOString(),
      org_id: orgId
    }));
    await this.putMany(STORES.TASKS, tasksWithCache);
  }

  async getCachedTasks(orgId, status = null) {
    const allTasks = await this.getAll(STORES.TASKS, 'org_id', orgId);
    
    if (status) {
      return allTasks.filter(task => task.status === status);
    }
    
    return allTasks;
  }

  async getCachedTask(taskId) {
    return await this.get(STORES.TASKS, taskId);
  }

  // Metadata methods
  async setMetadata(key, value) {
    await this.put(STORES.METADATA, { key, value, updated_at: new Date().toISOString() });
  }

  async getMetadata(key) {
    const result = await this.get(STORES.METADATA, key);
    return result ? result.value : null;
  }

  async getLastSync(type) {
    return await this.getMetadata(`last_sync_${type}`);
  }

  async setLastSync(type) {
    await this.setMetadata(`last_sync_${type}`, new Date().toISOString());
  }

  // Get unsynced items
  async getUnsyncedItems(storeName) {
    return await this.getAll(storeName, 'is_synced', false);
  }
}

// Singleton instance
const offlineStorage = new OfflineStorage();
export default offlineStorage;
export { STORES };