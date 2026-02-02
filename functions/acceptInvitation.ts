/**
 * Accept Invitation - Einladung akzeptieren
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { token, code } = await req.json();

        if (!token && !code) {
            return Response.json(
                { error: 'token or code required' },
                { status: 400 }
            );
        }

        // Finde Einladung
        let invitation;

        if (token) {
            const invitations = await base44.asServiceRole.entities.Invitation.filter({
                token,
                status: 'pending'
            });
            invitation = invitations[0];
        } else if (code) {
            const invitations = await base44.asServiceRole.entities.Invitation.filter({
                code,
                status: 'pending'
            });
            invitation = invitations[0];
        }

        if (!invitation) {
            return Response.json(
                { error: 'Invitation not found' },
                { status: 404 }
            );
        }

        // Prüfe Ablaufdatum
        if (invitation.expires_at && new Date(invitation.expires_at) < new Date()) {
            // Update zu expired
            await base44.asServiceRole.entities.Invitation.update(invitation.id, {
                status: 'expired'
            });

            return Response.json(
                { error: 'Invitation has expired' },
                { status: 410 }
            );
        }

        // Prüfe ob E-Mail matched
        if (user.email !== invitation.email) {
            return Response.json(
                { error: 'Invitation email does not match' },
                { status: 403 }
            );
        }

        const seatType = invitation.metadata?.seatType || 'team_member';

        // Erstelle SeatAllocation
        const seat = await base44.asServiceRole.entities.SeatAllocation.create({
            org_id: invitation.org_id,
            user_id: user.id,
            seat_type: seatType,
            status: 'active',
            resource_access: {
                buildings: invitation.metadata?.buildings
            },
            assigned_at: new Date().toISOString(),
            assigned_by: 'system'
        });

        // Markiere Einladung als akzeptiert
        await base44.asServiceRole.entities.Invitation.update(invitation.id, {
            status: 'accepted',
            accepted_at: new Date().toISOString(),
            accepted_by: user.id
        });

        // Sende Bestätigungs-E-Mail
        await base44.integrations.Core.SendEmail({
            to: user.email,
            subject: 'Willkommen bei HausmeisterPro!',
            body: `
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
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎉 Herzlich Willkommen!</h1>
    </div>
    <div class="content">
      <p>Hallo ${user.full_name},</p>
      <p>Ihre Einladung wurde akzeptiert! Sie haben jetzt Zugriff auf HausmeisterPro.</p>
      
      <p style="text-align: center;">
        <a href="https://hausmeister.app/dashboard" class="button">→ Zum Dashboard</a>
      </p>
      
      <p style="font-size: 13px; color: #666; margin-top: 30px;">
        Viel Erfolg bei der Verwaltung!
      </p>
    </div>
  </div>
</body>
</html>
            `
        });

        return Response.json({
            success: true,
            seat,
            redirectUrl: seatType === 'customer_viewer' ? '/customer-portal' : '/dashboard'
        });

    } catch (error) {
        console.error('Accept invitation error:', error);
        return Response.json(
            { error: error.message },
            { status: 500 }
        );
    }
});