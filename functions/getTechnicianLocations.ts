import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only admins can view all technician locations
    if (user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const userProfile = await base44.auth.me();
    const orgId = userProfile.org_id;

    // Get latest active locations for all technicians
    const allLocations = await base44.asServiceRole.entities.TechnicianLocation.filter({
      org_id: orgId,
      is_tracking_active: true
    }, '-timestamp', 100);

    // Group by user_id to get most recent location per technician
    const latestByUser = {};
    for (const location of allLocations) {
      if (!latestByUser[location.user_id]) {
        latestByUser[location.user_id] = location;
      }
    }

    return Response.json({
      success: true,
      locations: Object.values(latestByUser)
    });
  } catch (error) {
    console.error('Error getting technician locations:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});