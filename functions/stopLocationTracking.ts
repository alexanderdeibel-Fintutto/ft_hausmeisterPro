import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Mark user's tracking as inactive
    const userProfile = await base44.auth.me();
    const orgId = userProfile.org_id;

    // Get latest active location
    const locations = await base44.entities.TechnicianLocation.filter({
      user_id: user.id,
      org_id: orgId,
      is_tracking_active: true
    }, '-created_date', 1);

    if (locations && locations.length > 0) {
      await base44.entities.TechnicianLocation.update(locations[0].id, {
        is_tracking_active: false
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error stopping location tracking:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});