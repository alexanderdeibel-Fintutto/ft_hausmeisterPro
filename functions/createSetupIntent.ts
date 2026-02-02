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

        const { clientId } = await req.json();

        if (!clientId) {
            return Response.json({ error: 'Client ID required' }, { status: 400 });
        }

        // Kunde laden
        const client = await base44.entities.Client.get(clientId);
        if (!client) {
            return Response.json({ error: 'Client not found' }, { status: 404 });
        }

        // Stripe Customer erstellen/abrufen
        let stripeCustomerId = client.stripe_customer_id;

        if (!stripeCustomerId) {
            const customer = await stripe.customers.create({
                email: client.email,
                name: client.name,
                metadata: {
                    client_id: client.id,
                    org_id: user.organization
                }
            });
            stripeCustomerId = customer.id;

            // Customer ID speichern
            await base44.entities.Client.update(client.id, {
                stripe_customer_id: stripeCustomerId
            });
        }

        // Setup Intent für SEPA erstellen
        const setupIntent = await stripe.setupIntents.create({
            customer: stripeCustomerId,
            payment_method_types: ['sepa_debit'],
            metadata: {
                client_id: client.id,
                org_id: user.organization
            }
        });

        return Response.json({
            success: true,
            clientSecret: setupIntent.client_secret,
            setupIntentId: setupIntent.id,
            publishableKey: Deno.env.get('STRIPE_PUBLISHABLE_KEY')
        });

    } catch (error) {
        console.error('Setup Intent creation error:', error);
        return Response.json({
            error: error.message,
            details: error.stack
        }, { status: 500 });
    }
});