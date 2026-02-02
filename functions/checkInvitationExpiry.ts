/**
 * Check Invitation Expiry - Markiere abgelaufene Einladungen
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        // Hole alle ausstehenden Einladungen
        const invitations = await base44.asServiceRole.entities.Invitation.filter({
            status: 'pending'
        }).catch(() => []);

        const now = new Date();
        let updatedCount = 0;

        // Prüfe jede Einladung
        for (const invitation of invitations) {
            if (invitation.expires_at) {
                const expiresAt = new Date(invitation.expires_at);
                if (expiresAt < now) {
                    // Markiere als abgelaufen
                    await base44.asServiceRole.entities.Invitation.update(
                        invitation.id,
                        { status: 'expired' }
                    );
                    updatedCount++;
                }
            }
        }

        return Response.json({
            success: true,
            expiredCount: updatedCount
        });

    } catch (error) {
        console.error('Check invitation expiry error:', error);
        return Response.json(
            { error: error.message },
            { status: 500 }
        );
    }
});