import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@17.5.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { invoiceId, paymentMethodId } = await req.json();

        if (!invoiceId || !paymentMethodId) {
            return Response.json({ error: 'Invoice ID and Payment Method ID required' }, { status: 400 });
        }

        // Rechnung laden
        const invoice = await base44.entities.Invoice.get(invoiceId);
        if (!invoice) {
            return Response.json({ error: 'Invoice not found' }, { status: 404 });
        }

        // Kunde laden
        const client = await base44.entities.Client.get(invoice.client_id);

        if (!client.stripe_customer_id) {
            return Response.json({ error: 'Client has no Stripe Customer ID' }, { status: 400 });
        }

        // Payment Intent für SEPA erstellen
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(invoice.total_amount * 100), // In Cent
            currency: 'eur',
            customer: client.stripe_customer_id,
            payment_method: paymentMethodId,
            payment_method_types: ['sepa_debit'],
            confirm: true,
            metadata: {
                invoice_id: invoice.id,
                invoice_number: invoice.invoice_number,
                client_id: client.id,
                org_id: invoice.org_id || user.organization
            },
            description: `Rechnung ${invoice.invoice_number} - ${client.name}`
        });

        // Payment-Eintrag erstellen
        const payment = await base44.entities.Payment.create({
            org_id: invoice.org_id || user.organization,
            invoice_id: invoice.id,
            client_id: client.id,
            amount: invoice.total_amount,
            currency: 'eur',
            payment_method: 'sepa_debit',
            status: 'processing',
            stripe_payment_intent_id: paymentIntent.id,
            stripe_payment_method_id: paymentMethodId,
            metadata: {
                created_by: user.email,
                created_at: new Date().toISOString()
            }
        });

        return Response.json({
            success: true,
            paymentIntentId: paymentIntent.id,
            paymentId: payment.id,
            status: paymentIntent.status
        });

    } catch (error) {
        console.error('SEPA payment error:', error);
        return Response.json({
            error: error.message,
            details: error.stack
        }, { status: 500 });
    }
});