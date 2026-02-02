import { useEffect, useRef } from 'react';
import { supabase } from '../services/supabase';

/**
 * Hook für Real-time Datenabonnements
 * Abonniert Änderungen an einer Supabase-Tabelle und ruft Callback auf
 */
export function useRealtimeSubscription(tableName, callback, filter = null) {
    const unsubscribeRef = useRef(null);

    useEffect(() => {
        // Build filter string for subscription
        let filterConfig = {
            event: '*',
            schema: 'public',
            table: tableName
        };

        // Add filter if provided
        if (filter) {
            filterConfig.filter = `${filter.column}=${filter.operator}.${filter.value}`;
        }

        const channel = supabase
            .channel(`${tableName}_${filter?.value || 'all'}`, { config: { broadcast: { self: true } } })
            .on('postgres_changes', filterConfig, (payload) => {
                if (payload.eventType && payload.new) {
                    callback(payload);
                }
            })
            .subscribe((status) => {
                console.log(`${tableName} subscription status:`, status);
            });

        unsubscribeRef.current = channel;

        return () => {
            if (unsubscribeRef.current) {
                supabase.removeChannel(unsubscribeRef.current);
            }
        };
    }, [tableName, callback, filter]);

    return () => {
        if (unsubscribeRef.current) {
            unsubscribeRef.current.unsubscribe();
        }
    };
}

/**
 * Hook für Echtzeit-Taskaktualisierungen
 */
export function useRealtimeTasks(orgId, callback) {
    return useRealtimeSubscription(
        'maintenance_tasks',
        callback,
        { column: 'org_id', operator: 'eq', value: orgId }
    );
}

/**
 * Hook für Echtzeit-Zeiteinträge
 */
export function useRealtimeTimeEntries(userId, callback) {
    return useRealtimeSubscription(
        'time_entries',
        callback,
        { column: 'user_id', operator: 'eq', value: userId }
    );
}

/**
 * Hook für Echtzeit-Inspektionen
 */
export function useRealtimeInspections(orgId, callback) {
    return useRealtimeSubscription(
        'inspections',
        callback,
        { column: 'org_id', operator: 'eq', value: orgId }
    );
}

export default useRealtimeSubscription;