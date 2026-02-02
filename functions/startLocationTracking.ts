import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { latitude, longitude, accuracy, speed, heading, building_id, task_id } = await req.json();

    // Validate coordinates
    if (!latitude || !longitude || typeof latitude !== 'number' || typeof longitude !== 'number') {
      return Response.json({ error: 'Invalid coordinates' }, { status: 400 });
    }

    // Get org_id from user profile
    const userProfile = await base44.auth.me();
    const orgId = userProfile.org_id;

    if (!orgId) {
      return Response.json({ error: 'No organization found' }, { status: 400 });
    }

    // Create location entry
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
    console.error('Error starting location tracking:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});