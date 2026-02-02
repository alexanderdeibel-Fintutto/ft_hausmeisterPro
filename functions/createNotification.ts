import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { user_email, type, title, message, related_entity_type, related_entity_id, send_email } = await req.json();

        if (!user_email || !type || !title || !message) {
            return Response.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Create notification
        const notification = await base44.asServiceRole.entities.Notification.create({
            user_email,
            type,
            title,
            message,
            related_entity_type: related_entity_type || null,
            related_entity_id: related_entity_id || null,
            is_read: false,
            send_email: send_email || false
        });

        // Send email if requested
        if (send_email) {
            try {
                await base44.asServiceRole.integrations.Core.SendEmail({
                    to: user_email,
                    subject: `🔔 ${title}`,
                    body: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                            <h2 style="color: #2563eb;">${title}</h2>
                            <p style="color: #374151; font-size: 16px; line-height: 1.5;">${message}</p>
                            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
                            <p style="color: #6b7280; font-size: 12px;">
                                Diese Benachrichtigung wurde automatisch generiert. 
                                Bitte loggen Sie sich ein, um weitere Details zu sehen.
                            </p>
                        </div>
                    `
                });
            } catch (emailError) {
                console.error('Email sending failed:', emailError);
                // Continue even if email fails
            }
        }

        // Send push notification
        try {
            await base44.asServiceRole.functions.invoke('sendPushToUser', {
                user_email,
                title,
                body: message,
                url: related_entity_id ? `/${related_entity_type?.toLowerCase()}/${related_entity_id}` : '/'
            });
        } catch (pushError) {
            console.error('Push notification failed:', pushError);
            // Continue even if push fails
        }

        return Response.json({ success: true, notification });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});