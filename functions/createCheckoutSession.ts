import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { tier, payment_method } = await req.json();

        if (!tier) {
            return Response.json({ error: 'tier required' }, { status: 400 });
        }

        const stripe = await import('npm:stripe@14.0.0').then(m => new m.default(Deno.env.get('STRIPE_SECRET_KEY')));

        // Get Stripe price for tier
        const prices = await stripe.prices.list({
            expand: ['data.product'],
            limit: 100
        });

        const tierPrice = prices.data.find(p => 
            p.product?.metadata?.app_id === 'hausmeisterpro' && 
            p.product?.metadata?.tier === tier.toLowerCase() &&
            p.recurring?.interval === 'month' &&
            p.active
        );

        if (!tierPrice) {
            return Response.json({ error: `Price not found for tier: ${tier}` }, { status: 400 });
        }

        // Get or create customer
        let customerId = user.stripe_customer_id;

        if (!customerId) {
            const customer = await stripe.customers.create({
                email: user.email,
                name: user.full_name,
                metadata: {
                    app_id: 'hausmeisterpro',
                    user_id: user.id
                }
            });
            customerId = customer.id;

            // Save customer ID to user
            await base44.auth.updateMe({ stripe_customer_id: customerId });
        }

        // Determine payment method types
        const paymentMethodTypes = payment_method === 'sepa' ? ['sepa_debit'] : ['card'];

        // Create checkout session
        const appUrl = Deno.env.get('APP_URL') || 'http://localhost:5173';
        const session = await stripe.checkout.sessions.create({
            customer: customerId,
            payment_method_types: paymentMethodTypes,
            mode: 'subscription',
            line_items: [
                {
                    price: tierPrice.id,
                    quantity: 1
                }
            ],
            success_url: `${appUrl}/UpgradeSuccess?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${appUrl}/HausmeisterProPricing`,
            metadata: {
                app_id: 'hausmeisterpro',
                tier: tier,
                user_id: user.id
            }
        });

        return Response.json({
            success: true,
            url: session.url,
            sessionId: session.id
        });
    } catch (error) {
        console.error('Error creating checkout session:', error);
        return Response.json(
            { error: error.message },
            { status: 500 }
        );
    }
});