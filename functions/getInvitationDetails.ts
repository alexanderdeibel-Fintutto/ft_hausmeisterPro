/**
 * Get Invitation Details - Hole Einladungsdetails für Annahme
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const { token, code } = await req.json();

        if (!token && !code) {
            return Response.json(
                { error: 'token or code required' },
                { status: 400 }
            );
        }

        let invitation;

        if (token) {
            // Suche by token
            const invitations = await base44.asServiceRole.entities.Invitation.filter({
                token,
                status: 'pending'
            });
            invitation = invitations[0];
        } else if (code) {
            // Suche by code
            const invitations = await base44.asServiceRole.entities.Invitation.filter({
                code,
                status: 'pending'
            });
            invitation = invitations[0];
        }

        if (!invitation) {
            return Response.json(
                { error: 'Invitation not found or expired' },
                { status: 404 }
            );
        }

        // Prüfe Ablaufdatum
        if (invitation.expires_at && new Date(invitation.expires_at) < new Date()) {
            return Response.json(
                { error: 'Invitation expired' },
                { status: 410 }
            );
        }

        // Hole Org-Details
        let org;
        try {
            org = await base44.asServiceRole.entities.Organization.get(invitation.org_id);
        } catch (err) {
            console.error('Failed to fetch org:', err);
        }

        return Response.json({
            seatType: invitation.metadata?.seatType,
            invitedBy: invitation.metadata?.invitedBy,
            personalMessage: invitation.metadata?.personalMessage,
            buildings: invitation.metadata?.buildings,
            expiresAt: invitation.expires_at,
            orgName: org?.name
        });

    } catch (error) {
        console.error('Get invitation error:', error);
        return Response.json(
            { error: error.message },
            { status: 500 }
        );
    }
});