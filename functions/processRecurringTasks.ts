import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Get all recurring tasks
    const recurringTasks = await base44.asServiceRole.entities.Task.filter({
      is_recurring: true,
      status: { $ne: 'cancelled' }
    });

    const today = new Date();
    const tasksToCreate = [];

    for (const task of recurringTasks) {
      if (!task.recurrence_rule) continue;

      const rule = task.recurrence_rule;
      const dueDate = new Date(task.due_date);
      const lastInstance = dueDate;

      // Check if we need to create a new instance
      const nextDate = calculateNextDate(lastInstance, rule.frequency, rule.interval);
      
      if (nextDate <= today) {
        // Check if end_date is set and if we've passed it
        if (rule.end_date && nextDate > new Date(rule.end_date)) {
          continue;
        }

        const newTask = {
          org_id: task.org_id,
          building_id: task.building_id,
          unit_id: task.unit_id,
          source_app: task.source_app,
          title: task.title,
          description: task.description,
          task_type: task.task_type,
          category: task.category,
          priority: task.priority,
          is_recurring: false,
          recurring_task_id: task.id,
          assigned_to: task.assigned_to,
          assigned_by: task.assigned_by,
          due_date: nextDate.toISOString().split('T')[0],
          due_time: task.due_time,
          estimated_duration_minutes: task.estimated_duration_minutes,
          estimated_cost: task.estimated_cost,
          status: 'open'
        };

        tasksToCreate.push(newTask);
      }
    }

    // Create all new task instances
    if (tasksToCreate.length > 0) {
      await base44.asServiceRole.entities.Task.bulkCreate(tasksToCreate);
    }

    return Response.json({
      success: true,
      created_count: tasksToCreate.length
    });
  } catch (error) {
    console.error('Error processing recurring tasks:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function calculateNextDate(lastDate, frequency, interval) {
  const next = new Date(lastDate);

  switch (frequency) {
    case 'daily':
      next.setDate(next.getDate() + interval);
      break;
    case 'weekly':
      next.setDate(next.getDate() + (7 * interval));
      break;
    case 'biweekly':
      next.setDate(next.getDate() + (14 * interval));
      break;
    case 'monthly':
      next.setMonth(next.getMonth() + interval);
      break;
    case 'quarterly':
      next.setMonth(next.getMonth() + (3 * interval));
      break;
    case 'yearly':
      next.setFullYear(next.getFullYear() + interval);
      break;
    default:
      next.setDate(next.getDate() + interval);
  }

  return next;
}