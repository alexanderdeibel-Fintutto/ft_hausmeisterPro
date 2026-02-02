/**
 * Automation: Prüfe ausstehende Einladungen
 * - Markiere als abgelaufen wenn zu alt
 * - Sende Reminder-Benachrichtigungen
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        // Hole alle ausstehenden Einladungen
        const invitations = await base44.asServiceRole.entities.Invitation.filter({
            status: 'pending'
        });

        const now = new Date();
        const results = {
            expired: 0,
            reminded: 0,
            active: 0
        };

        for (const inv of invitations) {
            // Ablaufdatum prüfen
            if (inv.expires_at && new Date(inv.expires_at) < now) {
                await base44.asServiceRole.entities.Invitation.update(inv.id, {
                    status: 'expired'
                });
                results.expired++;
                continue;
            }

            // Reminder senden wenn 2 Tage vor Ablauf
            const daysUntilExpiry = inv.expires_at 
                ? Math.floor((new Date(inv.expires_at) - now) / (1000 * 60 * 60 * 24))
                : null;

            if (daysUntilExpiry !== null && daysUntilExpiry <= 2 && daysUntilExpiry > 0) {
                // Prüfe ob Reminder bereits gesendet (via metadata)
                const lastReminder = inv.metadata?.last_reminder_sent;
                const daysSinceReminder = lastReminder 
                    ? Math.floor((now - new Date(lastReminder)) / (1000 * 60 * 60 * 24))
                    : null;

                if (!lastReminder || daysSinceReminder >= 1) {
                    // Sende E-Mail Reminder
                    try {
                        await base44.integrations.Core.SendEmail({
                            to: inv.email,
                            subject: `Erinnerung: HausmeisterPro-Einladung – ${daysUntilExpiry} Tag(e) verbleibend`,
                            body: getEmailTemplate(inv, daysUntilExpiry)
                        });

                        // Update metadata mit Reminder-Zeitstempel
                        const updatedMetadata = inv.metadata || {};
                        updatedMetadata.last_reminder_sent = now.toISOString();
                        updatedMetadata.reminder_count = (updatedMetadata.reminder_count || 0) + 1;

                        await base44.asServiceRole.entities.Invitation.update(inv.id, {
                            metadata: updatedMetadata
                        });

                        results.reminded++;
                    } catch (emailErr) {
                        console.error(`Failed to send reminder for ${inv.email}:`, emailErr);
                    }
                }
            } else {
                results.active++;
            }
        }

        return Response.json({
            success: true,
            processed: invitations.length,
            results
        });

    } catch (error) {
        console.error('Check pending invitations error:', error);
        return Response.json({
            success: false,
            error: error.message
        }, { status: 500 });
    }
});

function getEmailTemplate(invitation, daysUntilExpiry) {
    const seatType = invitation.metadata?.seatType || 'team_member';
    const invitedBy = invitation.metadata?.invitedBy?.name || 'Ein Kollege';
    const expiryText = daysUntilExpiry === 1 ? 'morgen' : `in ${daysUntilExpiry} Tagen`;

    const seatTypeText = {
        hausmeister: 'als Hausmeister',
        team_member: 'ins Team',
        customer_viewer: 'zum Auftraggeber-Portal',
        partner: 'als Partner'
    }[seatType] || 'zu HausmeisterPro';

    const inviteUrl = `https://hausmeister.app/invite?token=${invitation.token}`;

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
    .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
    .footer { font-size: 12px; color: #666; margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>⏰ Einladung läuft ab!</h1>
    </div>
    <div class="content">
      <p>Hallo,</p>
      <p><strong>${invitedBy}</strong> hat Sie eingeladen, HausmeisterPro ${seatTypeText}.</p>
      <p>Ihre Einladung läuft <strong>${expiryText}</strong> ab!</p>
      <p style="font-size: 14px; background: #fff3cd; padding: 12px; border-radius: 4px; border-left: 4px solid #ffc107;">
        Wenn Sie die Einladung nicht annehmen, können Sie nicht auf die Plattform zugreifen.
      </p>
      <a href="${inviteUrl}" class="button">→ Einladung annehmen</a>
      <p style="font-size: 13px; color: #666; margin-top: 30px;">
        Falls Sie diese Einladung nicht erwarten oder ablehnen möchten, ignorieren Sie diese E-Mail.
      </p>
    </div>
    <div class="footer">
      <p>© 2026 HausmeisterPro. Alle Rechte vorbehalten.</p>
    </div>
  </div>
</body>
</html>
    `;
}