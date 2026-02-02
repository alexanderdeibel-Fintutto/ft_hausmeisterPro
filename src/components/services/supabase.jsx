import { createClient } from '@supabase/supabase-js';

// Supabase-Client für direkten Datenzugriff
// WICHTIG: Wird nur für Daten genutzt, NICHT für Auth (Auth läuft über Base44)
const SUPABASE_URL = 'https://aaefocdqgdgexkcrjhks.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZWZvY2RxZ2RnZXhrY3JqaGtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3NjA0NzAsImV4cCI6MjA4NDMzNjQ3MH0.qsLTEZo7shbafWY9w4Fo7is9GDW-1Af1wup_iCy2vVQ';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper: User-Profil per supabase_user_id holen
export async function getUserProfile(supabaseUserId) {
  // Wenn keine ID übergeben, aktuellen User verwenden
  if (!supabaseUserId) {
    const user = await getCurrentUser();
    if (!user) return null;
    supabaseUserId = user.id;
  }
  
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*, primary_org:organizations(*)')
    .eq('id', supabaseUserId)
    .single();
  
  return error ? null : data;
}

// Helper: Primäre Organisation des Users holen
export async function getPrimaryOrg() {
  const user = await getCurrentUser();
  if (!user) return null;
  
  const profile = await getUserProfile(user.id);
  return profile?.primary_org || null;
}

// Helper: Alle Orgs des Users (via seat_allocations)
export async function getUserOrganizations(supabaseUserId) {
  if (!supabaseUserId) return [];
  
  const { data, error } = await supabase
    .from('seat_allocations')
    .select('seat_type, status, org:org_id(id, name, phone, logo_url, address)')
    .eq('user_id', supabaseUserId)
    .eq('status', 'active');
  
  if (error) return [];
  
  // Dedupliziere Orgs und füge seat_type hinzu
  const orgMap = new Map();
  data.forEach(seat => {
    if (seat.org && !orgMap.has(seat.org.id)) {
      orgMap.set(seat.org.id, { 
        ...seat.org, 
        seat_type: seat.seat_type 
      });
    }
  });
  
  return Array.from(orgMap.values());
}

// Alias für Kompatibilität
export const getUserOrgs = getUserOrganizations;

// Helper: Aktuellen Supabase User holen (für Legacy-Komponenten)
export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export default supabase;