import { useState, useEffect, useRef, useCallback } from 'react';

export function useDataCache(fetchFn, dependencies = [], ttl = 5 * 60 * 1000) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const cacheRef = useRef({ data: null, timestamp: null });

  const isCacheValid = useCallback(() => {
    if (!cacheRef.current.data || !cacheRef.current.timestamp) return false;
    return Date.now() - cacheRef.current.timestamp < ttl;
  }, [ttl]);

  useEffect(() => {
    const loadData = async () => {
      // Return cached data if valid
      if (isCacheValid()) {
        setData(cacheRef.current.data);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const result = await fetchFn();
        cacheRef.current = { data: result, timestamp: Date.now() };
        setData(result);
      } catch (err) {
        setError(err.message);
        // Use stale cache on error if available
        if (cacheRef.current.data) {
          setData(cacheRef.current.data);
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, dependencies);

  const refresh = useCallback(async () => {
    cacheRef.current = { data: null, timestamp: null };
    setLoading(true);
    try {
      const result = await fetchFn();
      cacheRef.current = { data: result, timestamp: Date.now() };
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [fetchFn]);

  return { data, loading, error, refresh };
}