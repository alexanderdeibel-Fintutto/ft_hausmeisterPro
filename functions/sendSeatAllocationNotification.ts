/**
 * Send Seat Allocation Notification - Benachrichtigung bei Seat-Änderungen
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { seatId, action } = await req.json();

        // Hole Seat-Details
        const seat = await base44.asServiceRole.entities.SeatAllocation.get(seatId);
        if (!seat) {
            return Response.json({ error: 'Seat not found' }, { status: 404 });
        }

        // Hole User-Details
        const user = await base44.asServiceRole.entities.User.get(seat.user_id);
        if (!user) {
            return Response.json({ error: 'User not found' }, { status: 404 });
        }

        let subject = '';
        let body = '';

        switch (action) {
            case 'suspended':
                subject = 'Dein Zugriff wurde temporär deaktiviert';
                body = `
Hallo ${user.full_name},

dein Zugriff auf HausmeisterPro wurde temporär deaktiviert. Du kannst wieder darauf zugreifen, wenn ein Administrator deinen Zugriff wiederherstellt.

Bei Fragen kontaktiere bitte deinen Team-Leiter.
                `.trim();
                break;

            case 'revoked':
                subject = 'Dein Zugriff wurde entfernt';
                body = `
Hallo ${user.full_name},

dein Zugriff auf HausmeisterPro wurde entfernt. Falls du Fragen hast, kontaktiere bitte deinen Team-Leiter.
                `.trim();
                break;

            case 'activated':
                subject = 'Dein Zugriff wurde wiederhergestellt';
                body = `
Hallo ${user.full_name},

dein Zugriff auf HausmeisterPro wurde wiederhergestellt. Du kannst dich jetzt wieder anmelden.
                `.trim();
                break;
        }

        if (subject && body) {
            await base44.integrations.Core.SendEmail({
                to: user.email,
                subject,
                body
            });
        }

        return Response.json({ success: true });

    } catch (error) {
        console.error('Send seat notification error:', error);
        return Response.json(
            { error: error.message },
            { status: 500 }
        );
    }
});