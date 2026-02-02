import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { taskId } = body;

    if (!taskId) {
      return Response.json({ error: 'Missing taskId' }, { status: 400 });
    }

    // Get all time entries for this task
    const timeEntries = await base44.entities.TimeEntry.filter({
      task_id: taskId
    });

    const totalMinutes = timeEntries.reduce((sum, entry) => sum + entry.duration_minutes, 0);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const entryCount = timeEntries.length;

    return Response.json({
      success: true,
      task_id: taskId,
      total_minutes: totalMinutes,
      total_hours: hours,
      total_minutes_remainder: minutes,
      formatted: `${hours}h ${minutes}m`,
      entry_count: entryCount,
      entries: timeEntries
    });
  } catch (error) {
    console.error('Error getting task total time:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});