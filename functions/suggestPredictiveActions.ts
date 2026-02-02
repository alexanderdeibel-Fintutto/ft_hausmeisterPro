import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { entityType = 'tasks', limit = 5 } = body;

    const actions = [];

    // Get tasks
    const tasks = await base44.entities.Task.filter({ created_by: user.email }, '-updated_date', 50);

    // Action 1: Complete overdue tasks
    const overdueTasks = tasks.filter(t => {
      return t.due_date && new Date(t.due_date) < new Date() && t.status === 'open';
    });

    if (overdueTasks.length > 0) {
      actions.push({
        id: `complete_overdue_${overdueTasks[0].id}`,
        type: 'complete_task',
        title: `Überfällige Aufgabe: "${overdueTasks[0].title}"`,
        reason: `Fällig seit ${new Date(overdueTasks[0].due_date).toLocaleDateString('de-DE')}`,
        priority: 'high'
      });
    }

    // Action 2: Start in-progress tasks
    const readyTasks = tasks.filter(t => t.status === 'open' && !t.assigned_to).slice(0, 3);
    readyTasks.forEach((task, idx) => {
      if (idx < 2) {
        actions.push({
          id: `start_task_${task.id}`,
          type: 'start_task',
          title: `Beginnen: "${task.title}"`,
          reason: 'Wartet auf Bearbeitung',
          priority: 'medium'
        });
      }
    });

    // Action 3: Review completed tasks
    const completedToday = tasks.filter(t => {
      return t.status === 'completed' && 
        new Date(t.completed_at).toDateString() === new Date().toDateString();
    });

    if (completedToday.length > 0) {
      actions.push({
        id: 'review_completed',
        type: 'review_tasks',
        title: `${completedToday.length} Aufgabe(n) heute abgeschlossen`,
        reason: 'Zur Überprüfung bereit',
        priority: 'low'
      });
    }

    return Response.json({ 
      actions: actions.slice(0, limit),
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});