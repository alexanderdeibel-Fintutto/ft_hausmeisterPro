/**
 * Hook zum Laden und Verwalten des Teams
 */

import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

export function useTeam() {
  const [members, setMembers] = useState([]);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadTeam();
  }, []);

  async function loadTeam() {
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

      // Team-Mitglieder laden
      const { data: teamData, error: teamError } = await supabase
        .from('seat_allocations')
        .select(`
          id, seat_type, status, created_at,
          user_profiles (
            id, first_name, last_name, email, phone, avatar_url
          )
        `)
        .eq('org_id', membership.org_id)
        .in('seat_type', ['team_member', 'partner'])
        .eq('status', 'active');

      if (teamError) throw teamError;

      const formattedMembers = teamData?.map(seat => ({
        id: seat.id,
        seatType: seat.seat_type,
        role: 'employee',
        joinedAt: seat.created_at,
        user: seat.user_profiles ? {
          id: seat.user_profiles.id,
          name: `${seat.user_profiles.first_name || ''} ${seat.user_profiles.last_name || ''}`.trim(),
          email: seat.user_profiles.email,
          phone: seat.user_profiles.phone,
          avatar: seat.user_profiles.avatar_url
        } : null
      })) || [];

      setMembers(formattedMembers);

      // Ausstehende Einladungen laden
      const { data: invitations } = await supabase
        .from('invitations')
        .select('*')
        .eq('org_id', membership.org_id)
        .in('status', ['pending', 'sent'])
        .contains('metadata', { seatType: 'team_member' });

      setPendingInvitations(invitations || []);

    } catch (err) {
      console.error('useTeam error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return {
    members,
    pendingInvitations,
    loading,
    error,
    refresh: loadTeam,
    totalCount: members.length + pendingInvitations.length
  };
}

export default useTeam;