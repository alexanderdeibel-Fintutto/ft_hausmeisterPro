import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized - Admin only' }, { status: 403 });
        }

        const { paymentId, confirmed } = await req.json();

        if (!paymentId) {
            return Response.json({ error: 'Payment ID required' }, { status: 400 });
        }

        // Payment laden
        const payment = await base44.entities.Payment.get(paymentId);
        if (!payment) {
            return Response.json({ error: 'Payment not found' }, { status: 404 });
        }

        if (payment.payment_method !== 'bank_transfer') {
            return Response.json({ error: 'Only bank transfers can be confirmed manually' }, { status: 400 });
        }

        if (confirmed) {
            // Payment als completed markieren
            await base44.entities.Payment.update(paymentId, {
                status: 'completed',
                paid_at: new Date().toISOString(),
                notes: `${payment.notes || ''}\n\nManuell bestätigt von ${user.email} am ${new Date().toLocaleString('de-DE')}`
            });

            // Rechnung als paid markieren
            await base44.entities.Invoice.update(payment.invoice_id, {
                status: 'paid',
                payment_date: new Date().toISOString().split('T')[0],
                payment_method: 'bank_transfer'
            });

            return Response.json({
                success: true,
                message: 'Payment confirmed successfully'
            });
        } else {
            // Payment ablehnen/stornieren
            await base44.entities.Payment.update(paymentId, {
                status: 'cancelled',
                notes: `${payment.notes || ''}\n\nAbgelehnt von ${user.email} am ${new Date().toLocaleString('de-DE')}`
            });

            return Response.json({
                success: true,
                message: 'Payment rejected'
            });
        }

    } catch (error) {
        console.error('Confirm bank transfer error:', error);
        return Response.json({
            error: error.message,
            details: error.stack
        }, { status: 500 });
    }
});