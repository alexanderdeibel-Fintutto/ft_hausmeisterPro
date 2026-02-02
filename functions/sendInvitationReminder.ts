/**
 * Send Invitation Reminder - Erinnerung an nicht akzeptierte Einladungen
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
        let sentCount = 0;
        const remindAfterHours = 48; // Erinnern nach 48 Stunden

        for (const invitation of invitations) {
            // Berechne Zeit seit Erstellung
            const createdAt = new Date(invitation.created_date);
            const hoursSinceCreation = (now - createdAt) / (1000 * 60 * 60);

            // Sende Erinnerung nach 48 Stunden, nicht zu nah an Ablaufdatum
            if (hoursSinceCreation > remindAfterHours) {
                const expiresAt = new Date(invitation.expires_at);
                const hoursUntilExpiry = (expiresAt - now) / (1000 * 60 * 60);

                if (hoursUntilExpiry > 24) { // Mindestens 24h vor Ablauf
                    try {
                        await base44.integrations.Core.SendEmail({
                            to: invitation.email,
                            subject: 'Erinnerung: Einladung zur HausmeisterPro',
                            body: `
Hallo,

du hast vor Kurzem eine Einladung zu HausmeisterPro erhalten.

${invitation.metadata?.personalMessage ? `Persönliche Nachricht:\n${invitation.metadata.personalMessage}\n` : ''}

Die Einladung ist noch ${Math.floor(hoursUntilExpiry)} Stunden gültig.

Akzeptiere die Einladung mit deinem Code: ${invitation.code}

Mit freundlichen Grüßen
${invitation.metadata?.invitedBy?.name || 'Dein Team'}
                            `.trim()
                        });
                        sentCount++;
                    } catch (err) {
                        console.error(`Failed to send reminder to ${invitation.email}:`, err.message);
                    }
                }
            }
        }

        return Response.json({
            success: true,
            remindersSent: sentCount
        });

    } catch (error) {
        console.error('Send invitation reminder error:', error);
        return Response.json(
            { error: error.message },
            { status: 500 }
        );
    }
});