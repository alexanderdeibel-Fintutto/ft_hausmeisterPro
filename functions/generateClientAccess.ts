import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { clientId } = await req.json();

        if (!clientId) {
            return Response.json({ error: 'Client ID required' }, { status: 400 });
        }

        // Kunde laden
        const client = await base44.entities.Client.get(clientId);
        if (!client) {
            return Response.json({ error: 'Client not found' }, { status: 404 });
        }

        // Token generieren
        const token = crypto.randomUUID();
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30); // 30 Tage gültig

        // Session erstellen
        await base44.entities.ClientSession.create({
            client_id: clientId,
            token,
            expires_at: expiresAt.toISOString(),
            is_active: true
        });

        // Magic Link generieren
        const baseUrl = req.headers.get('origin') || 'http://localhost:3000';
        const magicLink = `${baseUrl}/#/ClientPortal?token=${token}`;

        // E-Mail an Kunden senden
        await base44.integrations.Core.SendEmail({
            to: client.email,
            subject: 'Zugang zu Ihrem Kundenportal',
            body: `
Hallo ${client.name},

Sie haben Zugang zu Ihrem persönlichen Kundenportal erhalten.

Klicken Sie auf den folgenden Link, um sich anzumelden:
${magicLink}

Dieser Link ist 30 Tage gültig.

Mit freundlichen Grüßen
            `
        });

        return Response.json({
            success: true,
            magicLink,
            expiresAt
        });

    } catch (error) {
        console.error('Generate client access error:', error);
        return Response.json({ 
            error: error.message 
        }, { status: 500 });
    }
});