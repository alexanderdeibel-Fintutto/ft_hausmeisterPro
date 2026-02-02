/**
 * Einladungs-Service für HausmeisterPro
 * Kann Einladungen SENDEN (Team, Kunden) und EMPFANGEN (von Vermietify)
 */

import { supabase } from './supabase';

const FUNCTIONS_URL = 'https://aaefocdqgdgexkcrjhks.supabase.co/functions/v1';

// ============================================================================
// EINLADUNGEN EMPFANGEN (von Vermietify/FinTutto)
// ============================================================================

/**
 * Einladungs-Details abrufen (für Preview-Seite)
 */
export async function getInvitationDetails(tokenOrCode) {
  try {
    const response = await fetch(
      `${FUNCTIONS_URL}/getInvitationDetails?token=${encodeURIComponent(tokenOrCode)}`
    );
    return await response.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Einladung annehmen
 */
export async function acceptInvitation(tokenOrCode) {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return { success: false, error: 'Nicht angemeldet', requiresAuth: true };
    }

    const response = await fetch(`${FUNCTIONS_URL}/acceptInvitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ tokenOrCode })
    });

    return await response.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// ============================================================================
// EINLADUNGEN SENDEN (Team-Mitglieder)
// ============================================================================

/**
 * Team-Mitglied einladen
 */
export async function inviteTeamMember({
  type = 'email',
  email,
  role = 'employee',
  buildings = [],
  personalMessage,
  expiresInDays = 14
}) {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Nicht angemeldet');

    const org = await getMyOrganization();
    if (!org) throw new Error('Keine Organisation gefunden');

    const response = await fetch(`${FUNCTIONS_URL}/inviteTeamMember`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        type,
        email,
        orgId: org.id,
        seatType: 'team_member',
        role,
        buildings,
        personalMessage,
        expiresInDays
      })
    });

    return await response.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// ============================================================================
// EINLADUNGEN SENDEN (Kunden/Auftraggeber)
// ============================================================================

/**
 * Kunde/Auftraggeber einladen (read-only Zugang)
 */
export async function inviteCustomer({
  type = 'email',
  email,
  name,
  buildings = [],
  personalMessage,
  expiresInDays = 30
}) {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Nicht angemeldet');

    const org = await getMyOrganization();
    if (!org) throw new Error('Keine Organisation gefunden');

    const response = await fetch(`${FUNCTIONS_URL}/inviteCustomer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        type,
        email,
        orgId: org.id,
        seatType: 'customer_viewer',
        name,
        buildings,
        personalMessage: personalMessage || `
          Guten Tag ${name || ''},
          
          ich lade Sie ein, meine Arbeit an Ihren Objekten transparent zu verfolgen.
          Sie können jederzeit sehen:
          - Erfasste Arbeitszeiten
          - Erledigte Aufgaben
          - Protokolle und Dokumentation
          - Zählerstand-Ablesungen
          
          Der Zugang ist für Sie kostenlos.
        `,
        expiresInDays
      })
    });

    return await response.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// ============================================================================
// EINLADUNGEN VERWALTEN
// ============================================================================

/**
 * Meine gesendeten Einladungen auflisten
 */
export async function listMyInvitations({ status = 'all', type = 'all' } = {}) {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Nicht angemeldet');

    const org = await getMyOrganization();
    if (!org) throw new Error('Keine Organisation gefunden');

    let query = supabase
      .from('invitations')
      .select('*')
      .eq('org_id', org.id)
      .order('created_at', { ascending: false });

    if (status !== 'all') {
      query = query.eq('status', status);
    }

    if (type === 'team') {
      query = query.contains('metadata', { seatType: 'team_member' });
    } else if (type === 'customer') {
      query = query.contains('metadata', { seatType: 'customer_viewer' });
    }

    const { data, error } = await query;
    if (error) throw error;

    return { success: true, invitations: data };
  } catch (error) {
    return { success: false, error: error.message, invitations: [] };
  }
}

/**
 * Einladung widerrufen
 */
export async function revokeInvitation(invitationId) {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Nicht angemeldet');

    const response = await fetch(`${FUNCTIONS_URL}/revokeInvitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ invitationId })
    });

    return await response.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Seat-Zuweisung widerrufen
 */
export async function revokeSeat(seatId) {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Nicht angemeldet');

    const response = await fetch(`${FUNCTIONS_URL}/revokeSeatAllocation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ seatId })
    });

    return await response.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function getMyOrganization() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('org_memberships')
    .select('organizations(*)')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .order('is_primary', { ascending: false })
    .limit(1)
    .maybeSingle();

  return data?.organizations;
}

export default {
  getInvitationDetails,
  acceptInvitation,
  inviteTeamMember,
  inviteCustomer,
  listMyInvitations,
  revokeInvitation,
  revokeSeat
};