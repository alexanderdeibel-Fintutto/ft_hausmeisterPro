import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Find all expired shares
    const allShares = await base44.asServiceRole.entities.DocumentShare.list();
    const now = new Date();
    let expiredCount = 0;

    for (const share of allShares) {
      if (share.expires_at && new Date(share.expires_at) < now && share.status === 'active') {
        // Update share status to expired
        await base44.asServiceRole.entities.DocumentShare.update(share.id, {
          status: 'expired'
        });

        // Send notification
        await base44.integrations.Core.SendEmail({
          to: share.shared_with_email,
          subject: `Zugriff auf "${share.document_id}" ist abgelaufen`,
          body: `Der Zugriff auf das Dokument von ${share.shared_by_name} ist am ${new Date(share.expires_at).toLocaleDateString('de-DE')} abgelaufen.`
        });

        // Log audit
        await base44.asServiceRole.entities.AuditLog.create({
          user_email: 'system',
          action: 'delete',
          entity_type: 'DocumentShare',
          entity_id: share.id,
          source_app: share.source_app,
          target_app: share.target_app,
          is_cross_app: share.is_cross_app
        });

        // Create notification
        await base44.asServiceRole.entities.Notification.create({
          user_email: share.shared_with_email,
          type: 'document_expired',
          title: 'Dokument-Zugriff abgelaufen',
          message: `Der Zugriff auf das Dokument ist abgelaufen`,
          related_entity_type: 'DocumentShare',
          related_entity_id: share.id,
          source_app: share.source_app,
          target_app: share.target_app,
          is_cross_app: share.is_cross_app
        });

        expiredCount++;
      }
    }

    return Response.json({
      success: true,
      expiredCount,
      timestamp: now.toISOString()
    });
  } catch (error) {
    console.error('Expiration error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});