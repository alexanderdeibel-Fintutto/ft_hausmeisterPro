import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createHmac } from 'node:crypto';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { webhookId, eventType, entityId, entityType, data } = await req.json();

        if (!webhookId) {
            return Response.json({ error: 'webhookId erforderlich' }, { status: 400 });
        }

        // Get webhook configuration
        const webhook = await base44.asServiceRole.entities.WebhookConfig.get(webhookId);

        if (!webhook.is_active) {
            return Response.json({ message: 'Webhook ist deaktiviert' }, { status: 200 });
        }

        // Check if event is configured
        if (!webhook.events.includes(eventType)) {
            return Response.json({ message: 'Event nicht konfiguriert' }, { status: 200 });
        }

        // Prepare payload
        const payload = {
            event: eventType,
            entity_type: entityType,
            entity_id: entityId,
            data: data,
            timestamp: new Date().toISOString(),
            webhook_id: webhookId
        };

        // Prepare headers
        const headers = {
            'Content-Type': 'application/json',
            'User-Agent': 'HausmeisterPro-Webhook/1.0',
            ...(webhook.headers || {})
        };

        // Add signature if secret is configured
        if (webhook.secret) {
            const signature = createHmac('sha256', webhook.secret)
                .update(JSON.stringify(payload))
                .digest('hex');
            headers['X-Webhook-Signature'] = signature;
        }

        // Send webhook
        const response = await fetch(webhook.url, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
        });

        const success = response.ok;

        // Update webhook stats
        await base44.asServiceRole.entities.WebhookConfig.update(webhookId, {
            last_triggered: new Date().toISOString(),
            success_count: webhook.success_count + (success ? 1 : 0),
            failure_count: webhook.failure_count + (success ? 0 : 1)
        });

        if (!success) {
            const errorText = await response.text();
            throw new Error(`Webhook-Fehler: ${response.status} - ${errorText}`);
        }

        return Response.json({
            success: true,
            status: response.status,
            webhook: webhook.name
        });
    } catch (error) {
        console.error('Webhook-Fehler:', error);
        return Response.json({ 
            success: false,
            error: error.message 
        }, { status: 500 });
    }
});