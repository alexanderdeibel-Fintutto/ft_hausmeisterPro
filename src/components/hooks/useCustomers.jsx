/**
 * Hook zum Laden der Kunden/Auftraggeber
 */

import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

export function useCustomers() {
  const [customers, setCustomers] = useState([]);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    try {
      setLoading(true);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Nicht angemeldet');

      const { data: membership } = await supabase
        .from('org_memberships')
        .select('org_id')
        .eq('user_id', user.id)
        .eq('is_primary', true)
        .maybeSingle();

      if (!membership) throw new Error('Keine Organisation');

      // Kunden (aktive Seats) laden
      const { data: customerData, error: custError } = await supabase
        .from('seat_allocations')
        .select(`
          id, seat_type, status, resource_access, created_at,
          user_profiles (
            id, first_name, last_name, email, phone
          )
        `)
        .eq('org_id', membership.org_id)
        .eq('seat_type', 'customer_viewer')
        .eq('status', 'active');

      if (custError) throw custError;

      const formattedCustomers = customerData?.map(seat => ({
        id: seat.id,
        addedAt: seat.created_at,
        buildings: seat.resource_access?.buildings || [],
        name: seat.resource_access?.viewerName || 
              (seat.user_profiles 
                ? `${seat.user_profiles.first_name} ${seat.user_profiles.last_name}`.trim()
                : 'Unbekannt'),
        email: seat.user_profiles?.email,
        phone: seat.user_profiles?.phone,
        userId: seat.user_profiles?.id
      })) || [];

      setCustomers(formattedCustomers);

      // Ausstehende Kunden-Einladungen
      const { data: invitations } = await supabase
        .from('invitations')
        .select('*')
        .eq('org_id', membership.org_id)
        .in('status', ['pending', 'sent'])
        .contains('metadata', { seatType: 'customer_viewer' });

      setPendingInvitations(invitations || []);

    } catch (err) {
      console.error('useCustomers error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return {
    customers,
    pendingInvitations,
    loading,
    error,
    refresh: loadCustomers,
    totalCount: customers.length
  };
}

export default useCustomers;