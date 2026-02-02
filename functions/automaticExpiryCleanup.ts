import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Get all expired shares
    const expiredShares = await base44.asServiceRole.entities.DocumentShare.filter({
      status: 'active'
    }, '-created_date', 1000);

    const now = new Date();
    const expiredCount = { revoked: 0, notified: 0 };

    for (const share of expiredShares) {
      if (share.expires_at && new Date(share.expires_at) < now) {
        // Mark as expired
        await base44.asServiceRole.entities.DocumentShare.update(share.id, {
          status: 'expired'
        });

        // Create notification
        await base44.asServiceRole.entities.Notification.create({
          user_email: share.shared_with_email,
          type: 'document_expired',
          title: 'Dokumentfreigabe abgelaufen',
          message: `Ihre Freigabe für "${share.document_id}" ist abgelaufen`,
          related_entity_type: 'DocumentShare',
          related_entity_id: share.id,
          source_app: share.source_app,
          is_cross_app: share.is_cross_app,
          send_email: true
        });

        // Send email notification
        try {
          await base44.integrations.Core.SendEmail({
            to: share.shared_with_email,
            subject: 'Dokumentfreigabe abgelaufen',
            body: `Ihre Freigabe für ein Dokument ist abgelaufen und nicht mehr verfügbar.`
          });
        } catch (e) {
          console.warn('Email send failed:', e.message);
        }

        // Log the expiry
        await base44.asServiceRole.entities.AuditLog.create({
          user_email: 'system',
          action: 'delete',
          entity_type: 'DocumentShare',
          entity_id: share.id,
          source_app: share.source_app,
          new_values: { status: 'expired' }
        });

        expiredCount.revoked++;
      }
    }

    return Response.json({
      success: true,
      processedCount: expiredCount.revoked,
      message: `${expiredCount.revoked} abgelaufene Freigaben verarbeitet`
    });
  } catch (error) {
    console.error('Cleanup error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});