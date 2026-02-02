import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Initialize HausmeisterPro App - Create default structures
 * Admin-only function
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

    const { org_name, org_type } = await req.json();

    if (!org_name || !org_type) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create Organization
    const org = await base44.entities.Organization.create({
      name: org_name,
      type: org_type,
      slug: org_name.toLowerCase().replace(/\s+/g, '-'),
      status: 'active'
    });

    // Create OrgMember for admin
    await base44.entities.OrgMember.create({
      org_id: org.id,
      user_id: user.id,
      role: 'owner',
      status: 'active',
      joined_at: new Date().toISOString()
    });

    // Create sample building
    const building = await base44.entities.Building.create({
      org_id: org.id,
      name: `${org_name} - Gebäude 1`,
      building_type: 'apartment_building',
      status: 'active'
    });

    // Create sample unit
    const unit = await base44.entities.Unit.create({
      org_id: org.id,
      building_id: building.id,
      name: 'Wohnung 1.1',
      unit_type: 'apartment',
      floor: '1',
      status: 'active'
    });

    return Response.json({
      success: true,
      organization: org,
      building: building,
      unit: unit,
      message: 'HausmeisterPro initialized successfully'
    });
  } catch (error) {
    console.error('Init error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});