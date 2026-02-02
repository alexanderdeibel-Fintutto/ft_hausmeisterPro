import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Supabase-Sync-Service für HausmeisterPro
 * Synchronisiert Daten zwischen Base44 und Supabase
 */

const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_KEY');

const supabaseHeaders = {
  'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=minimal'
};

/**
 * Sync Organization
 */
async function syncOrganization(org) {
  const { id, name, slug, type, email, phone, street, house_number, zip, city, status, created_at, updated_at } = org;
  
  const response = await fetch(`${SUPABASE_URL}/rest/v1/organizations`, {
    method: 'POST',
    headers: supabaseHeaders,
    body: JSON.stringify({
      id,
      name,
      slug,
      type,
      email,
      phone,
      street,
      house_number,
      zip,
      city,
      status,
      created_at,
      updated_at
    })
  });

  if (!response.ok) {
    console.error(`Failed to sync organization ${id}:`, await response.text());
    return false;
  }
  return true;
}

/**
 * Sync Building
 */
async function syncBuilding(building) {
  const { id, org_id, name, street, house_number, zip, city, latitude, longitude, building_type, total_units, year_built, status, created_at, updated_at } = building;
  
  const response = await fetch(`${SUPABASE_URL}/rest/v1/buildings`, {
    method: 'POST',
    headers: supabaseHeaders,
    body: JSON.stringify({
      id,
      org_id,
      name,
      street,
      house_number,
      zip,
      city,
      latitude,
      longitude,
      building_type,
      total_units,
      year_built,
      status,
      created_at,
      updated_at
    })
  });

  if (!response.ok) {
    console.error(`Failed to sync building ${id}:`, await response.text());
    return false;
  }
  return true;
}

/**
 * Sync Unit
 */
async function syncUnit(unit) {
  const { id, building_id, org_id, name, unit_type, floor, area_sqm, rooms, status, created_at, updated_at } = unit;
  
  const response = await fetch(`${SUPABASE_URL}/rest/v1/units`, {
    method: 'POST',
    headers: supabaseHeaders,
    body: JSON.stringify({
      id,
      building_id,
      org_id,
      name,
      unit_type,
      floor,
      area_sqm,
      rooms,
      status,
      created_at,
      updated_at
    })
  });

  if (!response.ok) {
    console.error(`Failed to sync unit ${id}:`, await response.text());
    return false;
  }
  return true;
}

/**
 * Sync Task
 */
async function syncTask(task) {
  const { id, org_id, building_id, unit_id, source_app, title, description, task_type, category, priority, status, assigned_to, due_date, due_time, started_at, completed_at, completion_notes, estimated_cost, actual_cost, created_at, updated_at, created_by } = task;
  
  const response = await fetch(`${SUPABASE_URL}/rest/v1/tasks`, {
    method: 'POST',
    headers: supabaseHeaders,
    body: JSON.stringify({
      id,
      org_id,
      building_id,
      unit_id,
      source_app,
      title,
      description,
      task_type,
      category,
      priority,
      status,
      assigned_to,
      due_date,
      due_time,
      started_at,
      completed_at,
      completion_notes,
      estimated_cost,
      actual_cost,
      created_at,
      updated_at,
      created_by
    })
  });

  if (!response.ok) {
    console.error(`Failed to sync task ${id}:`, await response.text());
    return false;
  }
  return true;
}

/**
 * Sync TimeEntry
 */
async function syncTimeEntry(entry) {
  const { id, org_id, user_id, building_id, unit_id, task_id, start_time, end_time, duration_minutes, entry_type, description, is_billable, hourly_rate, is_billed, status, created_at, updated_at } = entry;
  
  const response = await fetch(`${SUPABASE_URL}/rest/v1/time_entries`, {
    method: 'POST',
    headers: supabaseHeaders,
    body: JSON.stringify({
      id,
      org_id,
      user_id,
      building_id,
      unit_id,
      task_id,
      start_time,
      end_time,
      duration_minutes,
      entry_type,
      description,
      is_billable,
      hourly_rate,
      is_billed,
      status,
      created_at,
      updated_at
    })
  });

  if (!response.ok) {
    console.error(`Failed to sync time entry ${id}:`, await response.text());
    return false;
  }
  return true;
}

/**
 * Main Sync Handler
 */
Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Only POST allowed' }, { status: 405 });
    }

    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { entity_type, entity_id } = await req.json();

    let synced = false;

    if (entity_type === 'Organization') {
      const org = await base44.entities.Organization.get(entity_id);
      synced = await syncOrganization(org);
    } else if (entity_type === 'Building') {
      const building = await base44.entities.Building.get(entity_id);
      synced = await syncBuilding(building);
    } else if (entity_type === 'Unit') {
      const unit = await base44.entities.Unit.get(entity_id);
      synced = await syncUnit(unit);
    } else if (entity_type === 'Task') {
      const task = await base44.entities.Task.get(entity_id);
      synced = await syncTask(task);
    } else if (entity_type === 'TimeEntry') {
      const entry = await base44.entities.TimeEntry.get(entity_id);
      synced = await syncTimeEntry(entry);
    } else {
      return Response.json({ error: 'Unknown entity type' }, { status: 400 });
    }

    if (!synced) {
      return Response.json({ error: 'Sync failed' }, { status: 500 });
    }

    return Response.json({ 
      success: true, 
      message: `${entity_type} synced to Supabase` 
    });
  } catch (error) {
    console.error('Sync error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});