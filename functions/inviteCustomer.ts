/**
 * Customer Invite - Lade Auftraggeber ein (Customer Viewer)
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { email, viewerName, buildings = [], orgId } = await req.json();

        if (!email || !orgId) {
            return Response.json({ error: 'email and orgId required' }, { status: 400 });
        }

        // Prüfe ob User Auftraggeber einladen darf
        const userSeats = await base44.asServiceRole.entities.SeatAllocation.filter({
            org_id: orgId,
            user_id: user.id
        });

        const canInvite = userSeats.some(s => s.status === 'active' && ['admin', 'owner'].includes(s.seat_type));

        if (!canInvite) {
            return Response.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Erstelle Einladung
        const code = generateCode();
        const token = generateToken();
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30); // 30 Tage gültig

        const invitation = await base44.asServiceRole.entities.Invitation.create({
            org_id: orgId,
            email,
            code,
            token,
            status: 'pending',
            expires_at: expiresAt.toISOString(),
            metadata: {
                seatType: 'customer_viewer',
                buildings: buildings.length > 0 ? buildings : undefined,
                viewerName,
                invitedBy: {
                    name: user.full_name,
                    email: user.email
                }
            },
            created_by: user.id
        });

        // Sende E-Mail
        const inviteUrl = `https://hausmeister.app/customer-portal?token=${token}`;

        await base44.integrations.Core.SendEmail({
            to: email,
            subject: `Einladung: Auftraggeber-Portal von ${user.full_name}`,
            body: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
    .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
    .benefits { background: white; border: 1px solid #e5e7eb; padding: 15px; border-radius: 4px; margin: 20px 0; }
    .benefits li { margin: 8px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>👁️ Ihr Auftraggeber-Portal</h1>
    </div>
    <div class="content">
      <p>Hallo${viewerName ? ' ' + viewerName : ''},</p>
      <p><strong>${user.full_name}</strong> hat Sie zum Auftraggeber-Portal von HausmeisterPro eingeladen.</p>
      
      <p><strong>Sie können sehen:</strong></p>
      <div class="benefits">
        <ul>
          <li>✓ Alle durchgeführten Arbeiten</li>
          <li>✓ Erfasste Zeiten und Kosten</li>
          <li>✓ Fotos und Dokumentation</li>
          <li>✓ Zählerstände und Messwerte</li>
          <li>✓ Wartungs-Protokolle</li>
        </ul>
      </div>
      
      <p style="text-align: center;">
        <a href="${inviteUrl}" class="button">→ Portal öffnen</a>
      </p>
      
      <p style="font-size: 13px; color: #666; margin-top: 30px;">
        Diese Einladung läuft am ${expiresAt.toLocaleDateString('de-DE')} ab.
      </p>
    </div>
  </div>
</body>
</html>
            `
        });

        return Response.json({
            success: true,
            invitation: {
                id: invitation.id,
                code,
                token,
                expiresAt: expiresAt.toISOString()
            }
        });

    } catch (error) {
        console.error('Invite customer error:', error);
        return Response.json({
            error: error.message
        }, { status: 500 });
    }
});

function generateCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function generateToken() {
    return crypto.getRandomValues(new Uint8Array(32))
        .reduce((acc, val) => acc + val.toString(16).padStart(2, '0'), '');
}