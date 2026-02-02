import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { commentId, content, authorEmail, entityType, entityId } = await req.json();

        // Erwähnungen im Text finden (z.B. @max.mustermann@example.com oder @Max Mustermann)
        const mentionRegex = /@([\w\s.]+@[\w.]+|[\w\s]+)/g;
        const mentions = [...content.matchAll(mentionRegex)].map(m => m[1]);

        if (mentions.length === 0) {
            return Response.json({ success: true, mentions: 0 });
        }

        // Alle Benutzer laden
        const users = await base44.asServiceRole.entities.User.list();
        const notificationsSent = [];

        for (const mention of mentions) {
            // User finden (entweder per Email oder Name)
            const mentionedUser = users.find(u => 
                u.email === mention || 
                u.full_name?.toLowerCase() === mention.toLowerCase()
            );

            if (mentionedUser && mentionedUser.email !== authorEmail) {
                // Benachrichtigung erstellen
                await base44.asServiceRole.entities.Notification.create({
                    user_email: mentionedUser.email,
                    type: 'mention',
                    title: 'Sie wurden erwähnt',
                    message: `${authorEmail} hat Sie in einem Kommentar erwähnt: "${content.substring(0, 100)}${content.length > 100 ? '...' : ''}"`,
                    related_entity_type: entityType,
                    related_entity_id: entityId,
                    send_email: true
                });
                
                notificationsSent.push(mentionedUser.email);
            }
        }

        return Response.json({
            success: true,
            mentions: mentions.length,
            notificationsSent
        });

    } catch (error) {
        console.error('Mention notification error:', error);
        return Response.json({ 
            error: error.message 
        }, { status: 500 });
    }
});