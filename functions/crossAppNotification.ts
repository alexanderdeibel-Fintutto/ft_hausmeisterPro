import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const {
      recipient,
      title,
      message,
      sourceApp,
      targetApp,
      actionUrl,
      priority = 'normal'
    } = await req.json();

    // Create notification record
    const notification = await base44.asServiceRole.entities.Notification.create({
      user_email: recipient,
      title,
      message,
      source_app: sourceApp,
      target_app: targetApp,
      action_url: actionUrl,
      priority,
      is_read: false,
      is_cross_app: sourceApp !== targetApp,
      created_at: new Date().toISOString()
    });

    // Send email notification
    await base44.integrations.Core.SendEmail({
      to: recipient,
      subject: `[${sourceApp}] ${title}`,
      body: `${message}\n\n${actionUrl ? `Mehr Info: ${actionUrl}` : ''}`
    });

    return Response.json({
      success: true,
      notificationId: notification.id
    });
  } catch (error) {
    console.error('Notification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});