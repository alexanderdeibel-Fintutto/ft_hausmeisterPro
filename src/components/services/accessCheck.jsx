/**
 * Umfassender Access-Check für HausmeisterPro
 * Prüft ALLE möglichen Zugangsarten
 */

import { supabase } from './supabase';

const APP_ID = 'hausmeisterpro';

/**
 * Hauptfunktion: Prüft Benutzer-Zugang und Typ
 */
export async function checkAppAccess() {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { hasAccess: false, error: 'Nicht angemeldet' };
    }

    // Parallel alle Zugangsarten prüfen
    const [
      ownSubscription,
      hausmeisterSeats,
      teamMembership,
      customerAccess
    ] = await Promise.all([
      checkOwnSubscription(user.id),
      checkHausmeisterSeats(user.id),
      checkTeamMembership(user.id),
      checkCustomerAccess(user.id)
    ]);

    // Priorität: Eigenes Abo > Hausmeister-Seat > Team-Mitglied > Kunde
    
    // 1. Eigenes Abo (Chef/Inhaber)
    if (ownSubscription.hasAccess) {
      return {
        hasAccess: true,
        accessType: 'owner',
        role: 'owner',
        tier: ownSubscription.tier,
        limits: ownSubscription.limits,
        canInviteTeam: true,
        canInviteCustomers: true,
        canManageBuildings: true
      };
    }

    // 2. Als Hausmeister eingeladen (von Vermieter/Verwaltung)
    if (hausmeisterSeats.hasAccess) {
      return {
        hasAccess: true,
        accessType: 'hausmeister_seat',
        role: 'employee',
        organizations: hausmeisterSeats.organizations,
        buildings: hausmeisterSeats.buildings,
        canInviteTeam: false,
        canInviteCustomers: false,
        canManageBuildings: false
      };
    }

    // 3. Als Team-Mitglied eingeladen (von anderem Hausmeister)
    if (teamMembership.hasAccess) {
      return {
        hasAccess: true,
        accessType: 'team_member',
        role: teamMembership.role,
        parentOrg: teamMembership.organization,
        buildings: teamMembership.buildings,
        canInviteTeam: false,
        canInviteCustomers: false,
        canManageBuildings: false
      };
    }

    // 4. Als Kunde/Auftraggeber (read-only)
    if (customerAccess.hasAccess) {
      return {
        hasAccess: true,
        accessType: 'customer_viewer',
        role: 'viewer',
        viewOnly: true,
        hausmeisterOrgs: customerAccess.organizations,
        canInviteTeam: false,
        canInviteCustomers: false,
        canManageBuildings: false
      };
    }

    // 5. Free Tier (bis 5 eigene Objekte)
    const freeTier = await checkFreeTier(user.id);
    if (freeTier.hasAccess) {
      return {
        hasAccess: true,
        accessType: 'free_tier',
        role: 'owner',
        tier: 'free',
        limits: freeTier.limits,
        canInviteTeam: false,
        canInviteCustomers: true,
        canManageBuildings: true
      };
    }

    return { hasAccess: false, reason: 'no_access' };

  } catch (error) {
    console.error('Access check error:', error);
    return { hasAccess: false, error: error.message };
  }
}

/**
 * Prüft eigene Subscription (Starter/Pro/Enterprise)
 */
async function checkOwnSubscription(userId) {
  const { data, error } = await supabase
    .from('subscriptions')
    .select(`
      id, status, tier,
      products (id, name, app_id, metadata)
    `)
    .eq('user_id', userId)
    .eq('status', 'active')
    .eq('products.app_id', APP_ID)
    .maybeSingle();

  if (error && error.code !== 'PGRST116') throw error;

  if (data) {
    const tier = data.tier || data.products?.metadata?.tier || 'starter';
    return {
      hasAccess: true,
      tier,
      subscriptionId: data.id,
      limits: getTierLimits(tier)
    };
  }

  return { hasAccess: false };
}

/**
 * Prüft Hausmeister-Seats (von Vermietify/FinTutto eingeladen)
 */
async function checkHausmeisterSeats(userId) {
  const { data, error } = await supabase
    .from('seat_allocations')
    .select(`
      id, seat_type, status, resource_access, granted_features,
      organizations (id, name, logo_url)
    `)
    .eq('user_id', userId)
    .eq('seat_type', 'hausmeister')
    .eq('status', 'active');

  if (error) throw error;

  if (data && data.length > 0) {
    const organizations = data.map(seat => ({
      id: seat.organizations.id,
      name: seat.organizations.name,
      logo: seat.organizations.logo_url,
      buildings: seat.resource_access?.buildings || [],
      features: seat.granted_features || []
    }));

    const allBuildings = organizations.flatMap(org => org.buildings);

    return {
      hasAccess: true,
      seatCount: data.length,
      organizations,
      buildings: allBuildings
    };
  }

  return { hasAccess: false };
}

/**
 * Prüft Team-Mitgliedschaft (von anderem Hausmeister eingeladen)
 */
async function checkTeamMembership(userId) {
  const { data, error } = await supabase
    .from('seat_allocations')
    .select(`
      id, seat_type, status, resource_access,
      organizations (id, name, logo_url)
    `)
    .eq('user_id', userId)
    .in('seat_type', ['team_member', 'partner'])
    .eq('status', 'active')
    .maybeSingle();

  if (error && error.code !== 'PGRST116') throw error;

  if (data) {
    return {
      hasAccess: true,
      role: 'employee',
      organization: data.organizations,
      buildings: data.resource_access?.buildings || []
    };
  }

  return { hasAccess: false };
}

/**
 * Prüft Kunden-Zugang (read-only für Auftraggeber)
 */
async function checkCustomerAccess(userId) {
  const { data, error } = await supabase
    .from('seat_allocations')
    .select(`
      id, seat_type, status, resource_access,
      organizations (id, name, logo_url)
    `)
    .eq('user_id', userId)
    .eq('seat_type', 'customer_viewer')
    .eq('status', 'active');

  if (error) throw error;

  if (data && data.length > 0) {
    return {
      hasAccess: true,
      organizations: data.map(seat => ({
        id: seat.organizations.id,
        name: seat.organizations.name,
        logo: seat.organizations.logo_url,
        buildings: seat.resource_access?.buildings || []
      }))
    };
  }

  return { hasAccess: false };
}

/**
 * Prüft Free Tier
 */
async function checkFreeTier(userId) {
  const { count } = await supabase
    .from('buildings')
    .select('id', { count: 'exact', head: true })
    .eq('created_by', userId);

  if (count === null || count < 5) {
    return {
      hasAccess: true,
      usedBuildings: count || 0,
      limits: getTierLimits('free')
    };
  }

  return { hasAccess: false };
}

/**
 * Tier-Limits
 */
function getTierLimits(tier) {
  const limits = {
    free: {
      buildings: 5,
      team_members: 0,
      customers: 3,
      photos_per_month: 50,
      features: ['tasks', 'time_tracking', 'basic_reports']
    },
    starter: {
      buildings: 25,
      team_members: 2,
      customers: 10,
      photos_per_month: -1,
      features: ['tasks', 'time_tracking', 'all_reports', 'winter_service', 'ocr_readings']
    },
    pro: {
      buildings: 100,
      team_members: 10,
      customers: 50,
      photos_per_month: -1,
      features: ['all']
    },
    enterprise: {
      buildings: -1,
      team_members: -1,
      customers: -1,
      photos_per_month: -1,
      features: ['all'],
      white_label: true,
      api_access: true
    }
  };

  return limits[tier] || limits.free;
}

export default { checkAppAccess, getTierLimits };