import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        // Check authentication (this should be called by automation, but verify admin)
        const user = await base44.auth.me();
        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        // Get all tasks with due dates
        const tasks = await base44.asServiceRole.entities.Task.filter({}, '-due_date', 1000);

        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(23, 59, 59, 999);

        const upcomingTasks = tasks.filter(task => {
            if (!task.due_date || task.status === 'done') return false;
            const dueDate = new Date(task.due_date);
            return dueDate >= now && dueDate <= tomorrow;
        });

        let notificationsCreated = 0;

        for (const task of upcomingTasks) {
            // Get task assignments
            const assignments = await base44.asServiceRole.entities.TaskAssignment.filter({ task_id: task.id });

            for (const assignment of assignments) {
                // Check if notification already sent today
                const existingNotifications = await base44.asServiceRole.entities.Notification.filter({
                    user_email: assignment.assigned_to_email,
                    related_entity_id: task.id,
                    type: 'deadline_reminder'
                });

                const notificationToday = existingNotifications.find(n => {
                    const created = new Date(n.created_date);
                    return created.toDateString() === now.toDateString();
                });

                if (!notificationToday) {
                    await base44.asServiceRole.entities.Notification.create({
                        user_email: assignment.assigned_to_email,
                        type: 'deadline_reminder',
                        title: 'Fälligkeitserinnerung',
                        message: `Die Task "${task.title}" ist morgen fällig!`,
                        related_entity_type: 'Task',
                        related_entity_id: task.id,
                        is_read: false,
                        send_email: true
                    });

                    // Send email
                    try {
                        await base44.asServiceRole.integrations.Core.SendEmail({
                            to: assignment.assigned_to_email,
                            subject: `⏰ Fälligkeitserinnerung: ${task.title}`,
                            body: `
                                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                                    <h2 style="color: #dc2626;">⏰ Fälligkeitserinnerung</h2>
                                    <p style="color: #374151; font-size: 16px; line-height: 1.5;">
                                        Die Task <strong>"${task.title}"</strong> ist morgen fällig!
                                    </p>
                                    ${task.description ? `<p style="color: #6b7280;">${task.description}</p>` : ''}
                                    <p style="color: #374151; margin-top: 20px;">
                                        Bitte loggen Sie sich ein, um den Status zu überprüfen.
                                    </p>
                                </div>
                            `
                        });
                    } catch (emailError) {
                        console.error('Email failed:', emailError);
                    }

                    notificationsCreated++;
                }
            }
        }

        return Response.json({ 
            success: true, 
            upcomingTasks: upcomingTasks.length,
            notificationsCreated 
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});