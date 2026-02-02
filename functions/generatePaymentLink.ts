import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { invoiceId } = await req.json();

        if (!invoiceId) {
            return Response.json({ error: 'Invoice ID required' }, { status: 400 });
        }

        // Rechnung laden
        const invoice = await base44.entities.Invoice.get(invoiceId);
        if (!invoice) {
            return Response.json({ error: 'Invoice not found' }, { status: 404 });
        }

        // Token generieren (falls noch nicht vorhanden)
        let token = invoice.payment_link_token;
        
        if (!token) {
            // Sicheren Token erstellen (32 Zeichen)
            token = Array.from(crypto.getRandomValues(new Uint8Array(16)))
                .map(b => b.toString(16).padStart(2, '0'))
                .join('');

            // Ablaufzeit: 30 Tage
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 30);

            // Token in Rechnung speichern
            await base44.entities.Invoice.update(invoiceId, {
                payment_link_token: token,
                payment_link_expires_at: expiresAt.toISOString()
            });
        }

        // Payment Link URL erstellen
        const appUrl = req.headers.get('origin') || 'https://your-app.base44.app';
        const paymentUrl = `${appUrl}/pay-invoice?token=${token}`;

        return Response.json({
            success: true,
            token,
            paymentUrl,
            expiresAt: invoice.payment_link_expires_at
        });

    } catch (error) {
        console.error('Payment link generation error:', error);
        return Response.json({
            error: error.message,
            details: error.stack
        }, { status: 500 });
    }
});