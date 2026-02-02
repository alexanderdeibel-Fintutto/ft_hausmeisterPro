import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { user_email, title, body, url } = await req.json();

        if (!user_email || !title || !body) {
            return Response.json({ 
                error: 'user_email, title und body sind erforderlich' 
            }, { status: 400 });
        }

        // Get user's push subscriptions
        const subscriptions = await base44.asServiceRole.entities.PushSubscription.filter({
            user_email,
            is_active: true
        });

        if (subscriptions.length === 0) {
            return Response.json({ 
                success: false,
                message: 'Keine aktiven Push-Subscriptions gefunden' 
            });
        }

        const results = [];

        for (const subscription of subscriptions) {
            try {
                const pushSubscription = {
                    endpoint: subscription.endpoint,
                    keys: subscription.keys
                };

                await base44.asServiceRole.functions.invoke('sendPushNotification', {
                    subscription: pushSubscription,
                    title,
                    body,
                    url
                });

                results.push({ success: true, device: subscription.device_info });
            } catch (error) {
                results.push({ success: false, error: error.message });
            }
        }

        return Response.json({ 
            success: true,
            results,
            sent: results.filter(r => r.success).length,
            total: subscriptions.length
        });
    } catch (error) {
        console.error('Push-Sende-Fehler:', error);
        return Response.json({ 
            success: false,
            error: error.message 
        }, { status: 500 });
    }
});