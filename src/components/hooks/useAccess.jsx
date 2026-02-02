/**
 * Hook für Zugriffs- und Berechtigungsprüfung
 */

import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import useOrg from '../useOrg';

export function useAccess() {
  const { currentOrg: org } = useOrg();
  const [user, setUser] = useState(null);
  const [seatAllocation, setSeatAllocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAccess();
  }, [org?.id]);

  async function checkAccess() {
    try {
      setLoading(true);
      
      // User laden
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      if (!user || !org?.id) {
        setSeatAllocation(null);
        setLoading(false);
        return;
      }

      // Seat Allocation laden
      const { data, error: seatError } = await supabase
        .from('seat_allocation')
        .select('*')
        .eq('org_id', org.id)
        .eq('user_id', user.id)
        .single();

      if (seatError && seatError.code !== 'PGRST116') {
        throw seatError;
      }

      setSeatAllocation(data);
    } catch (err) {
      console.error('Access check error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Abgeleitete Properties
  const hasAccess = !!seatAllocation;
  const isOwner = user?.user_metadata?.isOwner === true || org?.owner_id === user?.id;
  const isAdmin = seatAllocation?.seat_type === 'admin' || isOwner;
  const isViewer = seatAllocation?.seat_type === 'customer_viewer';
  const viewOnly = isViewer;
  const role = seatAllocation?.seat_type || 'none';
  const accessType = seatAllocation?.seat_type;
  
  // Feature-Limits basierend auf Tier
  const tier = org?.tier || 'free';
  const limits = {
    team_members: tier === 'free' ? 2 : tier === 'starter' ? 5 : tier === 'pro' ? -1 : 10,
    customers: tier === 'free' ? 3 : tier === 'starter' ? 10 : tier === 'pro' ? -1 : 50,
    buildings: tier === 'free' ? 1 : tier === 'starter' ? 5 : tier === 'pro' ? -1 : 100,
  };

  // Berechtigungen
  const canInviteTeam = hasAccess && (isOwner || isAdmin);
  const canInviteCustomers = hasAccess && (isOwner || isAdmin);
  const canManageBuildings = hasAccess && (isOwner || isAdmin);
  const canViewTeam = hasAccess && !isViewer;
  const canViewCustomers = hasAccess && !isViewer;
  const canDeleteMembers = isOwner;

  // Organisations-Daten
  const hausmeisterOrgs = org ? [org] : [];

  return {
    user,
    org,
    seatAllocation,
    loading,
    error,
    hasAccess,
    isOwner,
    isAdmin,
    isViewer,
    viewOnly,
    role,
    accessType,
    tier,
    limits,
    canInviteTeam,
    canInviteCustomers,
    canManageBuildings,
    canViewTeam,
    canViewCustomers,
    canDeleteMembers,
    hausmeisterOrgs,
  };
}