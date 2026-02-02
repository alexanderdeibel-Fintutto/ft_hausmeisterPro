/**
 * Update Seat Allocation Details
 * Status, Ressourcen-Zugriff, etc.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { seatId, status, resourceAccess, orgId } = await req.json();

        if (!seatId || !orgId) {
            return Response.json({ error: 'seatId and orgId required' }, { status: 400 });
        }

        // Prüfe Berechtigung
        const userSeats = await base44.asServiceRole.entities.SeatAllocation.filter({
            org_id: orgId,
            user_id: user.id
        });

        const isAdmin = userSeats.some(s => ['admin', 'owner'].includes(s.seat_type));

        if (!isAdmin) {
            return Response.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Update Seat
        const updateData = {};
        
        if (status) {
            updateData.status = status;
        }
        
        if (resourceAccess) {
            updateData.resource_access = resourceAccess;
        }

        if (Object.keys(updateData).length === 0) {
            return Response.json({ error: 'No data to update' }, { status: 400 });
        }

        const updated = await base44.asServiceRole.entities.SeatAllocation.update(seatId, updateData);

        return Response.json({
            success: true,
            seat: updated
        });

    } catch (error) {
        console.error('Update seat error:', error);
        return Response.json({
            error: error.message
        }, { status: 500 });
    }
});