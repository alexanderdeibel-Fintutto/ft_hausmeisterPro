import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * GPS Tracking Service
 * Records location data for field workers
 */

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'POST only' }, { status: 405 });
    }

    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { latitude, longitude, task_id } = await req.json();

    if (!latitude || !longitude) {
      return Response.json({ error: 'Missing coordinates' }, { status: 400 });
    }

    // Get or create active time entry
    const timeEntries = await base44.entities.TimeEntry.filter({
      user_id: user.id,
      status: 'running'
    }, '-created_date', 1);

    let timeEntry = timeEntries?.[0];

    if (!timeEntry) {
      // Create new time entry
      timeEntry = await base44.entities.TimeEntry.create({
        org_id: user.org_id || '',
        user_id: user.id,
        task_id,
        start_time: new Date().toISOString(),
        start_latitude: latitude,
        start_longitude: longitude,
        entry_type: 'work',
        status: 'running'
      });
    } else {
      // Update with end location
      await base44.entities.TimeEntry.update(timeEntry.id, {
        end_latitude: latitude,
        end_longitude: longitude
      });
    }

    return Response.json({
      success: true,
      time_entry_id: timeEntry.id,
      message: 'Location tracked'
    });
  } catch (error) {
    console.error('GPS tracking error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});