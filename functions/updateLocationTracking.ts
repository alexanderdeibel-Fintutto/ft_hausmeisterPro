import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { latitude, longitude, accuracy, speed, heading, building_id, task_id } = await req.json();

    if (!latitude || !longitude) {
      return Response.json({ error: 'Invalid coordinates' }, { status: 400 });
    }

    // Get user's org_id
    const userProfile = await base44.auth.me();
    const orgId = userProfile.org_id;

    // Create new location entry (history)
    const location = await base44.entities.TechnicianLocation.create({
      user_id: user.id,
      org_id: orgId,
      latitude,
      longitude,
      accuracy: accuracy || 10,
      speed: speed || 0,
      heading: heading || 0,
      building_id,
      task_id,
      is_tracking_active: true,
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      location_id: location.id
    });
  } catch (error) {
    console.error('Error updating location tracking:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});