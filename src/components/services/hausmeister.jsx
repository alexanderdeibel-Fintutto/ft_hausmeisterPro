import { supabase } from './supabase';

// Meine offenen Tasks (Multi-Org)
export async function getMyOpenTasks(userId) {
  const { data, error } = await supabase
    .from('maintenance_tasks')
    .select(`
      *,
      building:building_id (id, name, street, city, latitude, longitude),
      unit:unit_id (id, name, floor),
      organization:org_id (id, name),
      assigned_user:assigned_to (first_name, last_name)
    `)
    .eq('assigned_to', userId)
    .in('status', ['offen', 'in_arbeit'])
    .order('priority', { ascending: false })
    .order('due_date', { ascending: true });

  return error ? [] : data;
}

// Alle Tasks eines Hausmeister (inkl. abgeschlossen)
export async function getAllMyTasks(userId, limit = 50) {
  const { data, error } = await supabase
    .from('maintenance_tasks')
    .select(`
      *,
      building:building_id (id, name, street, city),
      unit:unit_id (id, name, floor),
      organization:org_id (id, name)
    `)
    .eq('assigned_to', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  return error ? [] : data;
}

// Tasks für eine bestimmte Org filtern
export async function getTasksByOrg(userId, orgId) {
  const { data, error } = await supabase
    .from('maintenance_tasks')
    .select(`
      *,
      building:building_id (id, name, street, city),
      unit:unit_id (id, name, floor),
      organization:org_id (id, name)
    `)
    .eq('assigned_to', userId)
    .eq('org_id', orgId)
    .order('priority', { ascending: false })
    .order('due_date', { ascending: true });

  return error ? [] : data;
}

// Gebäude einer Org mit Unit-Count
export async function getOrgBuildings(orgId) {
  const { data, error } = await supabase
    .from('buildings')
    .select(`
      id,
      name,
      street,
      house_number,
      zip,
      city,
      latitude,
      longitude,
      unit_count,
      building_type
    `)
    .eq('org_id', orgId)
    .eq('status', 'active')
    .order('name', { ascending: true });

  return error ? [] : data;
}

// Einheiten eines Gebäudes mit Mieter
export async function getBuildingUnits(buildingId) {
  const { data, error } = await supabase
    .from('units')
    .select(`
      id,
      name,
      floor,
      position,
      occupancy_status,
      unit_type,
      current_tenant_id,
      tenants:current_tenant_id (
        id,
        first_name,
        last_name,
        phone,
        mobile,
        email
      )
    `)
    .eq('building_id', buildingId)
    .eq('status', 'active')
    .order('floor', { ascending: true })
    .order('name', { ascending: true });

  return error ? [] : data;
}

// Task erstellen
export async function createTask(taskData) {
  const { data, error } = await supabase
    .from('maintenance_tasks')
    .insert([taskData])
    .select()
    .single();

  return error ? null : data;
}

// Task aktualisieren
export async function updateTask(taskId, updates) {
  const { data, error } = await supabase
    .from('maintenance_tasks')
    .update(updates)
    .eq('id', taskId)
    .select()
    .single();

  return error ? null : data;
}

// Task-Status ändern
export async function updateTaskStatus(taskId, status) {
  const { data, error } = await supabase
    .from('maintenance_tasks')
    .update({ 
      status,
      updated_at: new Date().toISOString()
    })
    .eq('id', taskId)
    .select()
    .single();

  return error ? null : data;
}

// Mieter-Kontaktinfos holen
export async function getTenantInfo(tenantId) {
  const { data, error } = await supabase
    .from('tenants')
    .select('*')
    .eq('id', tenantId)
    .single();

  return error ? null : data;
}