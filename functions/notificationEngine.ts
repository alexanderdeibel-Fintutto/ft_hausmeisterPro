import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Notification Engine
 * Sends deadline reminders, task assignments, approvals
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { notification_type, user_id, title, message, related_entity_id } = await req.json();

    // Create notification log
    const notification = await base44.entities.NotificationLog.create({
      org_id: user.org_id || '',
      user_id,
      notification_type,
      title,
      message,
      related_entity_id,
      sent_via: 'in_app',
      delivery_status: 'sent',
      is_read: false
    });

    // TODO: Send via email/SMS/push based on user preferences
    // await sendEmailNotification(user_id, title, message);

    return Response.json({
      success: true,
      notification_id: notification.id,
      message: 'Notification created'
    });
  } catch (error) {
    console.error('Notification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});