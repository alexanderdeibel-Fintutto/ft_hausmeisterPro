import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, shareId, documentId, recipientEmail, message } = await req.json();

    if (!action || !shareId) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get share details
    const share = await base44.asServiceRole.entities.DocumentShare.filter({
      id: shareId
    });

    if (!share || share.length === 0) {
      return Response.json({ error: 'Share not found' }, { status: 404 });
    }

    const shareData = share[0];

    // Get document details
    const doc = await base44.asServiceRole.entities.Document.filter({
      id: documentId || shareData.document_id
    });

    const document = doc[0] || {};

    // Create notification
    const notification = {
      user_email: recipientEmail || shareData.shared_with_email,
      title: `Dokument geteilt: ${document.title || 'Dokument'}`,
      message: message || `${shareData.shared_by_name || 'Jemand'} hat "${document.title || 'ein Dokument'}" mit dir geteilt.`,
      type: action === 'share_created' ? 'document_shared' : 
            action === 'permission_changed' ? 'document_shared' : 'document_expired',
      related_entity_type: 'DocumentShare',
      related_entity_id: shareId,
      source_app: shareData.source_app || 'core',
      is_read: false,
      send_email: true
    };

    // Save notification to database
    await base44.asServiceRole.entities.Notification.create(notification);

    // Send email if configured
    try {
      const emailSubject = action === 'share_created' 
        ? `Dokument geteilt: ${document.title || 'Dokument'}`
        : action === 'permission_changed'
        ? `Änderung der Berechtigung: ${document.title || 'Dokument'}`
        : `Zugriff abgelaufen: ${document.title || 'Dokument'}`;

      const emailBody = action === 'share_created'
        ? `${shareData.shared_by_name || 'Jemand'} hat das Dokument "${document.title || 'ein Dokument'}" mit dir geteilt.\n\n${message || 'Klicke auf den Link unten, um es anzusehen.'}`
        : action === 'permission_changed'
        ? `Deine Berechtigung für "${document.title || 'ein Dokument'}" wurde auf "${shareData.access_level}" geändert.\n\n${message || ''}`
        : `Dein Zugriff auf "${document.title || 'ein Dokument'}" ist abgelaufen.`;

      await base44.integrations.Core.SendEmail({
        to: notification.user_email,
        subject: emailSubject,
        body: emailBody
      });
    } catch (emailError) {
      console.warn('Email send failed:', emailError);
    }

    return Response.json({ 
      success: true, 
      notificationId: 'created',
      message: 'Notification sent successfully'
    });
  } catch (error) {
    console.error('Share notification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});