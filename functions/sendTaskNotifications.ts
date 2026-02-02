import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://aaefocdqgdgexkcrjhks.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZWZvY2RxZ2RnZXhrY3JqaGtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3NjA0NzAsImV4cCI6MjA4NDMzNjQ3MH0.qsLTEZo7shbafWY9w4Fo7is9GDW-1Af1wup_iCy2vVQ'
);

Deno.serve(async (req) => {
  try {
    const { event } = await req.json();

    if (event.type === 'task.assigned') {
      // Sende Benachrichtigung bei Aufgabenzuweisung
      const { data: task } = await supabase
        .from('tasks')
        .select('*, assigned_to, org_id')
        .eq('id', event.taskId)
        .single();

      if (task?.assigned_to) {
        await fetch(`${Deno.env.get('BASE44_URL')}/api/functions/sendPushNotification`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: task.assigned_to,
            orgId: task.org_id,
            notificationType: 'new_task_assignment',
            title: 'Neue Aufgabe zugewiesen',
            body: task.title,
            taskId: task.id,
            taskTitle: task.title
          })
        });
      }
    } else if (event.type === 'task.urgent') {
      // Sende Benachrichtigung für dringende Aufgaben
      const { data: task } = await supabase
        .from('tasks')
        .select('*, assigned_to, org_id, priority')
        .eq('id', event.taskId)
        .single();

      if (task?.assigned_to) {
        await fetch(`${Deno.env.get('BASE44_URL')}/api/functions/sendPushNotification`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: task.assigned_to,
            orgId: task.org_id,
            notificationType: task.priority === 'notfall' ? 'emergency_tasks' : 'urgent_tasks',
            title: task.priority === 'notfall' ? '🚨 NOTFALL' : '⚠️ Dringende Aufgabe',
            body: task.title,
            taskId: task.id,
            taskTitle: task.title,
            priority: task.priority
          })
        });
      }
    } else if (event.type === 'task.overdue') {
      // Sende Benachrichtigung für überfällige Aufgaben
      const { data: task } = await supabase
        .from('tasks')
        .select('*, assigned_to, org_id')
        .eq('id', event.taskId)
        .single();

      if (task?.assigned_to) {
        await fetch(`${Deno.env.get('BASE44_URL')}/api/functions/sendPushNotification`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: task.assigned_to,
            orgId: task.org_id,
            notificationType: 'overdue_tasks',
            title: 'Aufgabe überfällig',
            body: `${task.title} ist überfällig`,
            taskId: task.id,
            taskTitle: task.title
          })
        });
      }
    } else if (event.type === 'task.status_updated') {
      // Sende Benachrichtigung bei Status-Änderung
      const { data: task } = await supabase
        .from('tasks')
        .select('*, assigned_to, org_id, status')
        .eq('id', event.taskId)
        .single();

      if (task?.assigned_to) {
        await fetch(`${Deno.env.get('BASE44_URL')}/api/functions/sendPushNotification`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: task.assigned_to,
            orgId: task.org_id,
            notificationType: 'task_status_updates',
            title: 'Aufgaben-Status aktualisiert',
            body: `${task.title} ist jetzt ${task.status}`,
            taskId: task.id,
            taskTitle: task.title
          })
        });
      }
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});