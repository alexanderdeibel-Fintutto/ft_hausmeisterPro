import { useState, useEffect, useCallback } from 'react';

const CACHE_KEY_PREFIX = 'doc_cache_';
const CACHE_EXPIRY_KEY = 'doc_cache_expiry_';
const CACHE_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 Tage

export const useDocumentCache = (documentId) => {
  const [cachedData, setCachedData] = useState(null);
  const [isCached, setIsCached] = useState(false);

  // Daten in Cache speichern
  const cacheDocument = useCallback((data) => {
    try {
      const key = `${CACHE_KEY_PREFIX}${documentId}`;
      const expiryKey = `${CACHE_EXPIRY_KEY}${documentId}`;
      
      localStorage.setItem(key, JSON.stringify(data));
      localStorage.setItem(expiryKey, (Date.now() + CACHE_DURATION).toString());
      
      setCachedData(data);
      setIsCached(true);
    } catch (error) {
      console.error('Cache error:', error);
    }
  }, [documentId]);

  // Daten aus Cache laden
  const getCachedDocument = useCallback(() => {
    try {
      const key = `${CACHE_KEY_PREFIX}${documentId}`;
      const expiryKey = `${CACHE_EXPIRY_KEY}${documentId}`;
      
      const expiry = localStorage.getItem(expiryKey);
      
      if (expiry && Date.now() > parseInt(expiry)) {
        localStorage.removeItem(key);
        localStorage.removeItem(expiryKey);
        return null;
      }
      
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Cache retrieval error:', error);
      return null;
    }
  }, [documentId]);

  // Cache laden beim Mount
  useEffect(() => {
    const cached = getCachedDocument();
    if (cached) {
      setCachedData(cached);
      setIsCached(true);
    }
  }, [documentId, getCachedDocument]);

  // Cache löschen
  const clearCache = useCallback(() => {
    try {
      const key = `${CACHE_KEY_PREFIX}${documentId}`;
      const expiryKey = `${CACHE_EXPIRY_KEY}${documentId}`;
      
      localStorage.removeItem(key);
      localStorage.removeItem(expiryKey);
      
      setCachedData(null);
      setIsCached(false);
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }, [documentId]);

  return {
    cachedData,
    isCached,
    cacheDocument,
    getCachedDocument,
    clearCache
  };
};

// Utilities für Batch-Cache-Operationen
export const useDocumentsCacheBatch = () => {
  const getAllCachedDocuments = useCallback(() => {
    try {
      const cached = [];
      for (let key in localStorage) {
        if (key.startsWith(CACHE_KEY_PREFIX)) {
          const data = localStorage.getItem(key);
          if (data) {
            cached.push(JSON.parse(data));
          }
        }
      }
      return cached;
    } catch (error) {
      console.error('Batch retrieval error:', error);
      return [];
    }
  }, []);

  const clearAllCache = useCallback(() => {
    try {
      const keysToRemove = [];
      for (let key in localStorage) {
        if (key.startsWith(CACHE_KEY_PREFIX) || key.startsWith(CACHE_EXPIRY_KEY)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
    } catch (error) {
      console.error('Batch clear error:', error);
    }
  }, []);

  return {
    getAllCachedDocuments,
    clearAllCache
  };
};