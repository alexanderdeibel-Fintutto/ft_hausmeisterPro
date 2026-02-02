import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const stripe = await import('npm:stripe@14.0.0').then(m => new m.default(Deno.env.get('STRIPE_SECRET_KEY')));

        // Get all subscriptions for HausmeisterPro
        const subscriptions = await stripe.subscriptions.list({
            expand: ['data.customer', 'data.items.data.price.product'],
            limit: 100,
            status: 'all'
        });

        let synced = 0;
        let errors = [];

        for (const subscription of subscriptions.data) {
            try {
                // Get tier from product metadata
                const product = subscription.items.data[0]?.price.product;
                const tier = product?.metadata?.tier || 'free';

                // Update customer with tier info
                if (subscription.customer?.email) {
                    // Store tier in customer metadata
                    await stripe.customers.update(subscription.customer.id, {
                        metadata: {
                            current_tier: tier,
                            subscription_id: subscription.id,
                            subscription_status: subscription.status
                        }
                    });

                    synced++;
                }
            } catch (error) {
                errors.push({
                    subscriptionId: subscription.id,
                    error: error.message
                });
            }
        }

        return Response.json({
            success: true,
            synced,
            total: subscriptions.data.length,
            errors: errors.length > 0 ? errors : null
        });
    } catch (error) {
        console.error('Error syncing Stripe metadata:', error);
        return Response.json(
            { error: error.message },
            { status: 500 }
        );
    }
});