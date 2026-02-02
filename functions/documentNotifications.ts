import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { documentId, action, recipientEmail, sharedBy } = await req.json();

    // Get document details
    const document = await base44.asServiceRole.entities.Document.get(documentId);

    // Create notification message
    let subject = '';
    let message = '';

    if (action === 'shared') {
      subject = `Dokument "${document.title}" wurde mit dir geteilt`;
      message = `${sharedBy} hat das Dokument "${document.title}" mit dir geteilt. Zugriffslevel: ${document.access_level || 'view'}`;
    } else if (action === 'access_revoked') {
      subject = `Zugriff auf "${document.title}" widerrufen`;
      message = `Dein Zugriff auf das Dokument "${document.title}" wurde widerrufen.`;
    } else if (action === 'accessed') {
      subject = `Dein Dokument "${document.title}" wurde angesehen`;
      message = `${recipientEmail} hat dein Dokument "${document.title}" angesehen.`;
    }

    // Send email notification
    await base44.integrations.Core.SendEmail({
      to: recipientEmail,
      subject,
      body: `${message}\n\nZugriff auf dein Portal: ${Deno.env.get('APP_URL')}`
    });

    // Create in-app notification
    await base44.asServiceRole.entities.Notification.create({
      user_email: recipientEmail,
      title: subject,
      message,
      type: 'document',
      related_entity_id: documentId,
      is_read: false
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Notification Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});