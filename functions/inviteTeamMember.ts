/**
 * Team Member Invite - Lade Team-Mitglied ein
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const {
            email,
            seatType = 'team_member',
            buildings = [],
            personalMessage,
            orgId
        } = await req.json();

        if (!email || !orgId) {
            return Response.json({ error: 'email and orgId required' }, { status: 400 });
        }

        // Prüfe ob User einladen darf
        const userSeats = await base44.asServiceRole.entities.SeatAllocation.filter({
            org_id: orgId,
            user_id: user.id
        });

        const canInvite = userSeats.some(s => s.status === 'active' && ['admin', 'owner'].includes(s.seat_type));

        if (!canInvite) {
            return Response.json({ error: 'Forbidden: Cannot invite members' }, { status: 403 });
        }

        // Erstelle Einladung
        const code = generateCode();
        const token = generateToken();
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 Tage gültig

        const invitation = await base44.asServiceRole.entities.Invitation.create({
            org_id: orgId,
            email,
            code,
            token,
            status: 'pending',
            expires_at: expiresAt.toISOString(),
            metadata: {
                seatType,
                buildings: buildings.length > 0 ? buildings : undefined,
                personalMessage,
                invitedBy: {
                    name: user.full_name,
                    email: user.email
                }
            },
            created_by: user.id
        });

        // Sende E-Mail
        const inviteUrl = `https://hausmeister.app/invite?token=${token}`;
        const messageText = personalMessage 
            ? `<p style="margin: 20px 0; padding: 15px; background: #f0f8ff; border-radius: 4px; border-left: 4px solid #0066cc;">
                  <strong>Nachricht:</strong><br/>
                  ${personalMessage}
               </p>`
            : '';

        await base44.integrations.Core.SendEmail({
            to: email,
            subject: `${user.full_name} hat Sie zu HausmeisterPro eingeladen`,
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
    .code-box { background: white; border: 2px dashed #667eea; padding: 15px; border-radius: 4px; text-align: center; margin: 20px 0; }
    .code-box p { margin: 0 0 10px 0; color: #666; }
    .code-box .code { font-size: 24px; font-weight: bold; color: #667eea; letter-spacing: 2px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎉 Sie sind eingeladen!</h1>
    </div>
    <div class="content">
      <p>Hallo,</p>
      <p><strong>${user.full_name}</strong> hat Sie zu HausmeisterPro eingeladen!</p>
      
      ${messageText}
      
      <p><strong>Ihre Einladung:</strong></p>
      <div class="code-box">
        <p>Code:</p>
        <div class="code">${code}</div>
      </div>
      
      <p style="text-align: center;">
        <a href="${inviteUrl}" class="button">→ Zur Einladung</a>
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
        console.error('Invite team member error:', error);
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