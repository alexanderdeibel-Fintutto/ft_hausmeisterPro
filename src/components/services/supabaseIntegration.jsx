import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
);

// =====================
// BUILDINGS
// =====================
export const buildingService = {
  async getAll(orgId) {
    const { data, error } = await supabase
      .from('v_buildings_summary')
      .select('*')
      .eq('org_id', orgId)
      .order('name');
    if (error) throw error;
    return data || [];
  },

  async getById(buildingId) {
    const { data, error } = await supabase
      .from('buildings')
      .select('*')
      .eq('id', buildingId)
      .single();
    if (error) throw error;
    return data;
  },

  async create(buildingData) {
    const { data, error } = await supabase
      .from('buildings')
      .insert([buildingData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(buildingId, buildingData) {
    const { data, error } = await supabase
      .from('buildings')
      .update(buildingData)
      .eq('id', buildingId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(buildingId) {
    const { error } = await supabase
      .from('buildings')
      .delete()
      .eq('id', buildingId);
    if (error) throw error;
  }
};

// =====================
// UNITS
// =====================
export const unitService = {
  async getByBuilding(buildingId) {
    const { data, error } = await supabase
      .from('v_units_with_lease')
      .select('*')
      .eq('building_id', buildingId)
      .order('unit_number');
    if (error) throw error;
    return data || [];
  },

  async getById(unitId) {
    const { data, error } = await supabase
      .from('units')
      .select('*')
      .eq('id', unitId)
      .single();
    if (error) throw error;
    return data;
  },

  async create(unitData) {
    const { data, error } = await supabase
      .from('units')
      .insert([unitData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(unitId, unitData) {
    const { data, error } = await supabase
      .from('units')
      .update(unitData)
      .eq('id', unitId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(unitId) {
    const { error } = await supabase
      .from('units')
      .delete()
      .eq('id', unitId);
    if (error) throw error;
  }
};

// =====================
// TENANTS
// =====================
export const tenantService = {
  async getByOrg(orgId) {
    const { data, error } = await supabase
      .from('tenants')
      .select('*')
      .eq('org_id', orgId)
      .order('last_name');
    if (error) throw error;
    return data || [];
  },

  async getByUnit(unitId) {
    const { data, error } = await supabase
      .from('tenants')
      .select('*')
      .eq('unit_id', unitId)
      .order('created_at', { ascending: false })
      .limit(1);
    if (error) throw error;
    return data?.[0] || null;
  },

  async getById(tenantId) {
    const { data, error } = await supabase
      .from('tenants')
      .select('*')
      .eq('id', tenantId)
      .single();
    if (error) throw error;
    return data;
  },

  async create(tenantData) {
    const { data, error } = await supabase
      .from('tenants')
      .insert([tenantData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(tenantId, tenantData) {
    const { data, error } = await supabase
      .from('tenants')
      .update(tenantData)
      .eq('id', tenantId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(tenantId) {
    const { error } = await supabase
      .from('tenants')
      .delete()
      .eq('id', tenantId);
    if (error) throw error;
  }
};

// =====================
// LEASE CONTRACTS
// =====================
export const leaseService = {
  async getByBuilding(buildingId) {
    const { data, error } = await supabase
      .from('v_active_leases')
      .select('*')
      .eq('building_id', buildingId);
    if (error) throw error;
    return data || [];
  },

  async getByUnit(unitId) {
    const { data, error } = await supabase
      .from('lease_contracts')
      .select('*')
      .eq('unit_id', unitId)
      .order('start_date', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async getById(leaseId) {
    const { data, error } = await supabase
      .from('lease_contracts')
      .select('*')
      .eq('id', leaseId)
      .single();
    if (error) throw error;
    return data;
  },

  async create(leaseData) {
    const { data, error } = await supabase
      .from('lease_contracts')
      .insert([leaseData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(leaseId, leaseData) {
    const { data, error } = await supabase
      .from('lease_contracts')
      .update(leaseData)
      .eq('id', leaseId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
};

// =====================
// METERS
// =====================
export const meterService = {
  async getByBuilding(buildingId) {
    const { data, error } = await supabase
      .from('v_meters_with_readings')
      .select('*')
      .eq('building_id', buildingId)
      .eq('is_active', true);
    if (error) throw error;
    return data || [];
  },

  async getByUnit(unitId) {
    const { data, error } = await supabase
      .from('v_meters_with_readings')
      .select('*')
      .eq('unit_id', unitId)
      .eq('is_active', true);
    if (error) throw error;
    return data || [];
  },

  async getById(meterId) {
    const { data, error } = await supabase
      .from('meters')
      .select('*')
      .eq('id', meterId)
      .single();
    if (error) throw error;
    return data;
  },

  async create(meterData) {
    const { data, error } = await supabase
      .from('meters')
      .insert([meterData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(meterId, meterData) {
    const { data, error } = await supabase
      .from('meters')
      .update(meterData)
      .eq('id', meterId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
};

// =====================
// METER READINGS
// =====================
export const meterReadingService = {
  async getByMeter(meterId, limit = 50) {
    const { data, error } = await supabase
      .from('meter_readings')
      .select('*')
      .eq('meter_id', meterId)
      .order('reading_date', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data || [];
  },

  async getByBuilding(buildingId, startDate, endDate) {
    const { data, error } = await supabase
      .from('meter_readings')
      .select('*')
      .eq('building_id', buildingId)
      .gte('reading_date', startDate)
      .lte('reading_date', endDate)
      .order('reading_date', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async create(readingData) {
    const { data, error } = await supabase
      .from('meter_readings')
      .insert([readingData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(readingId, readingData) {
    const { data, error } = await supabase
      .from('meter_readings')
      .update(readingData)
      .eq('id', readingId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(readingId) {
    const { error } = await supabase
      .from('meter_readings')
      .delete()
      .eq('id', readingId);
    if (error) throw error;
  }
};

export default {
  buildingService,
  unitService,
  tenantService,
  leaseService,
  meterService,
  meterReadingService
};