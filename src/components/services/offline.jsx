// Offline-Support mit LocalStorage
const OFFLINE_QUEUE_KEY = 'hausmeister_offline_queue';
const OFFLINE_CACHE_KEY = 'hausmeister_cache';

export class OfflineManager {
  // Queue für Offline-Operationen
  static addToQueue(operation) {
    try {
      const queue = this.getQueue();
      queue.push({
        ...operation,
        timestamp: new Date().toISOString(),
        id: `${Date.now()}_${Math.random()}`
      });
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
      return true;
    } catch (e) {
      console.error('Queue Error:', e);
      return false;
    }
  }

  static getQueue() {
    try {
      const data = localStorage.getItem(OFFLINE_QUEUE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Queue Read Error:', e);
      return [];
    }
  }

  static clearQueue() {
    try {
      localStorage.removeItem(OFFLINE_QUEUE_KEY);
    } catch (e) {
      console.error('Queue Clear Error:', e);
    }
  }

  static removeFromQueue(operationId) {
    try {
      const queue = this.getQueue();
      const filtered = queue.filter(op => op.id !== operationId);
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(filtered));
    } catch (e) {
      console.error('Queue Remove Error:', e);
    }
  }

  // Cache für schnellere Daten
  static cacheData(key, data) {
    try {
      const cache = this.getCache();
      cache[key] = {
        data,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(cache));
    } catch (e) {
      console.error('Cache Error:', e);
    }
  }

  static getCachedData(key) {
    try {
      const cache = this.getCache();
      return cache[key]?.data || null;
    } catch (e) {
      console.error('Cache Read Error:', e);
      return null;
    }
  }

  static getCache() {
    try {
      const data = localStorage.getItem(OFFLINE_CACHE_KEY);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      console.error('Cache Get Error:', e);
      return {};
    }
  }

  static clearCache() {
    try {
      localStorage.removeItem(OFFLINE_CACHE_KEY);
    } catch (e) {
      console.error('Cache Clear Error:', e);
    }
  }

  // Offline-Status
  static isOffline() {
    return !navigator.onLine;
  }
}

export default OfflineManager;