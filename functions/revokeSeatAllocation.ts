/**
 * Widerrufe einen Seat für einen Benutzer
 * Nur für Inhaber/Admins
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { seatId, orgId } = await req.json();

        if (!seatId || !orgId) {
            return Response.json({ error: 'seatId and orgId required' }, { status: 400 });
        }

        // Prüfe ob User Admin/Owner dieser Org ist
        const seat = await base44.asServiceRole.entities.SeatAllocation.get(seatId);
        
        if (seat.org_id !== orgId) {
            return Response.json({ error: 'Invalid org' }, { status: 400 });
        }

        const userSeat = await base44.asServiceRole.entities.SeatAllocation.filter({
            org_id: orgId,
            user_id: user.id
        });

        const isAdmin = userSeat.some(s => ['admin', 'owner'].includes(s.seat_type));

        if (!isAdmin) {
            return Response.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Widerrufe Seat
        await base44.asServiceRole.entities.SeatAllocation.update(seatId, {
            status: 'revoked',
            revoked_at: new Date().toISOString(),
            revoked_by: user.id
        });

        // Sende Benachrichtigungs-E-Mail
        const targetUser = await base44.asServiceRole.entities.User.get(seat.user_id);
        
        await base44.integrations.Core.SendEmail({
            to: targetUser.email,
            subject: 'Ihr Zugriff auf HausmeisterPro wurde widerrufen',
            body: `Hallo ${targetUser.full_name},\n\nIhr Zugriff auf HausmeisterPro wurde widerrufen.\n\nWenn Sie denken, das ist ein Fehler, kontaktieren Sie bitte Ihren Administrator.`
        });

        return Response.json({
            success: true,
            message: 'Seat revoked successfully'
        });

    } catch (error) {
        console.error('Revoke seat error:', error);
        return Response.json({
            error: error.message
        }, { status: 500 });
    }
});