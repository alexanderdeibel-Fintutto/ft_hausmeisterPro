import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, action, changes } = await req.json();

    // Get document
    const document = await base44.entities.Document.get(documentId);

    if (!document) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Log the change
    await base44.asServiceRole.entities.AuditLog.create({
      user_email: user.email,
      action,
      entity_type: 'Document',
      entity_id: documentId,
      source_app: document.source_app || 'core',
      new_values: changes
    });

    // Get all shares for this document
    const shares = await base44.asServiceRole.entities.DocumentShare.filter({
      document_id: documentId,
      status: 'active'
    });

    // Notify all recipients of changes
    const notifications = [];
    for (const share of shares) {
      if (share.shared_with_email !== user.email) {
        notifications.push(
          base44.asServiceRole.entities.Notification.create({
            user_email: share.shared_with_email,
            type: 'project_update',
            title: `Dokument aktualisiert: ${document.title}`,
            message: `${user.full_name} hat das Dokument aktualisiert`,
            related_entity_type: 'Document',
            related_entity_id: documentId,
            source_app: share.source_app,
            target_app: share.target_app,
            is_cross_app: share.is_cross_app
          })
        );
      }
    }

    await Promise.all(notifications);

    return Response.json({
      success: true,
      notifiedCount: notifications.length,
      action
    });
  } catch (error) {
    console.error('Sync error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});