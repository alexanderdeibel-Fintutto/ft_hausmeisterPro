import { useEffect, useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';

export function useRealtimeMonitoring(entityName, filter = {}) {
  const [data, setData] = useState([]);
  const [isLive, setIsLive] = useState(false);
  const unsubscribeRef = useRef(null);

  useEffect(() => {
    let currentData = [];

    // Initial load
    const loadInitial = async () => {
      try {
        const entity = base44.entities[entityName];
        if (!entity) return;
        
        const items = await entity.filter(filter);
        currentData = items || [];
        setData(currentData);
      } catch (err) {
        console.error(`Failed to load ${entityName}:`, err);
      }
    };

    loadInitial();

    // Subscribe to real-time updates
    try {
      const entity = base44.entities[entityName];
      if (!entity?.subscribe) return;

      unsubscribeRef.current = entity.subscribe((event) => {
        setIsLive(true);

        switch (event.type) {
          case 'create':
            // Check if matches filter
            const matchesFilter = Object.entries(filter).every(
              ([key, value]) => event.data?.[key] === value
            );
            if (matchesFilter) {
              currentData = [event.data, ...currentData].slice(0, 100);
              setData([...currentData]);
            }
            break;

          case 'update':
            currentData = currentData.map(item =>
              item.id === event.id ? event.data : item
            );
            setData([...currentData]);
            break;

          case 'delete':
            currentData = currentData.filter(item => item.id !== event.id);
            setData([...currentData]);
            break;

          default:
            break;
        }

        // Auto-hide live indicator after 2 seconds
        setTimeout(() => setIsLive(false), 2000);
      });
    } catch (err) {
      console.error(`Failed to subscribe to ${entityName}:`, err);
    }

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [entityName, JSON.stringify(filter)]);

  return { data, isLive };
}