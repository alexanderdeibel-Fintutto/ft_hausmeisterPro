import { useEffect, useCallback } from 'react';
import { supabase } from './services/supabase';

export function useRealtimeSync(entityName, userId, orgId, callback) {
  useEffect(() => {
    if (!entityName || !userId || !orgId) return;

    // Subscribe to realtime changes
    const subscription = supabase
      .channel(`${entityName}:${orgId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: entityName,
          filter: `org_id=eq.${orgId}`
        },
        (payload) => {
          if (payload.new) {
            // Handle insert/update
            callback({
              type: 'update',
              data: payload.new
            });
          } else if (payload.old) {
            // Handle delete
            callback({
              type: 'delete',
              data: payload.old
            });
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [entityName, userId, orgId, callback]);
}

export default useRealtimeSync;