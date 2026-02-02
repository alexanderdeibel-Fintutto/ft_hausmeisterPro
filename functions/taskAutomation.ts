import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Auto-generate tasks from maintenance schedules
 * Called via automation: weekly check
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin required' }, { status: 403 });
    }

    // Get all active maintenance schedules
    const schedules = await base44.entities.MaintenanceSchedule.list();
    let createdCount = 0;

    for (const schedule of schedules) {
      if (!schedule.is_active || !schedule.next_due) continue;

      const nextDue = new Date(schedule.next_due);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      nextDue.setHours(0, 0, 0, 0);

      // If due date is today or overdue
      if (nextDue <= today) {
        // Create task
        await base44.entities.Task.create({
          org_id: schedule.org_id,
          building_id: schedule.building_id,
          title: `Maintenance: ${schedule.description}`,
          description: `Scheduled maintenance - ${schedule.description}`,
          task_type: 'maintenance',
          priority: 'normal',
          assigned_to: schedule.assigned_to,
          due_date: new Date().toISOString().split('T')[0],
          estimated_duration_minutes: schedule.estimated_duration_minutes,
          estimated_cost: schedule.estimated_cost,
          status: 'open'
        });

        createdCount++;

        // Update schedule next_due
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + schedule.frequency_days);
        await base44.entities.MaintenanceSchedule.update(schedule.id, {
          last_performed: new Date().toISOString().split('T')[0],
          next_due: nextDate.toISOString().split('T')[0]
        });
      }
    }

    return Response.json({
      success: true,
      created_tasks: createdCount,
      message: `Created ${createdCount} tasks from maintenance schedules`
    });
  } catch (error) {
    console.error('Task automation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});