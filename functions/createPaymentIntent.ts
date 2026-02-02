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

        const { invoiceId } = await req.json();

        if (!invoiceId) {
            return Response.json({ error: 'Invoice ID required' }, { status: 400 });
        }

        // Rechnung laden
        const invoice = await base44.entities.Invoice.get(invoiceId);
        if (!invoice) {
            return Response.json({ error: 'Invoice not found' }, { status: 404 });
        }

        // Kunde laden
        const client = await base44.entities.Client.get(invoice.client_id);

        // Stripe Customer erstellen/abrufen
        let stripeCustomerId = client.stripe_customer_id;

        if (!stripeCustomerId) {
            const customer = await stripe.customers.create({
                email: client.email,
                name: client.name,
                metadata: {
                    client_id: client.id,
                    org_id: invoice.org_id || user.organization
                }
            });
            stripeCustomerId = customer.id;

            // Customer ID im Client speichern
            await base44.entities.Client.update(client.id, {
                stripe_customer_id: stripeCustomerId
            });
        }

        // Payment Intent erstellen
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(invoice.total_amount * 100), // In Cent
            currency: 'eur',
            customer: stripeCustomerId,
            metadata: {
                invoice_id: invoice.id,
                invoice_number: invoice.invoice_number,
                client_id: client.id,
                org_id: invoice.org_id || user.organization
            },
            description: `Rechnung ${invoice.invoice_number} - ${client.name}`,
            automatic_payment_methods: {
                enabled: true
            }
        });

        // Payment-Eintrag in Datenbank erstellen
        const payment = await base44.entities.Payment.create({
            org_id: invoice.org_id || user.organization,
            invoice_id: invoice.id,
            client_id: client.id,
            amount: invoice.total_amount,
            currency: 'eur',
            payment_method: 'stripe_card',
            status: 'pending',
            stripe_payment_intent_id: paymentIntent.id,
            metadata: {
                created_by: user.email,
                created_at: new Date().toISOString()
            }
        });

        return Response.json({
            success: true,
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id,
            paymentId: payment.id,
            publishableKey: Deno.env.get('STRIPE_PUBLISHABLE_KEY')
        });

    } catch (error) {
        console.error('Payment Intent creation error:', error);
        return Response.json({
            error: error.message,
            details: error.stack
        }, { status: 500 });
    }
});