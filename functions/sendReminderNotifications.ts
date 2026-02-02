import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Get all pending reminders due in next hour
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

    const reminders = await base44.asServiceRole.entities.Reminder.filter(
      { 
        reminder_sent: false,
        is_completed: false
      }
    );

    const toSend = reminders.filter(r => {
      const dueDate = new Date(r.due_date);
      return dueDate <= oneHourLater && dueDate >= now;
    });

    for (const reminder of toSend) {
      const user = await base44.asServiceRole.entities.User.filter(
        { id: reminder.user_id }
      );

      if (user && user[0]) {
        await base44.integrations.Core.SendEmail({
          to: user[0].email,
          subject: `Erinnerung: ${reminder.title}`,
          body: `
            <h2>${reminder.title}</h2>
            <p>Deine Erinnerung ist fällig: ${new Date(reminder.due_date).toLocaleString('de-DE')}</p>
            <p>Priorität: ${reminder.priority}</p>
          `
        });

        await base44.asServiceRole.entities.Reminder.update(reminder.id, {
          reminder_sent: true
        });
      }
    }

    return Response.json({
      sent: toSend.length
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});