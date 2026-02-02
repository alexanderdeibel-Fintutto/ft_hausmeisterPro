import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const stripe = await import('npm:stripe@14.0.0').then(m => new m.default(Deno.env.get('STRIPE_SECRET_KEY')));

        // Get customer ID from user metadata
        const customerId = user.stripe_customer_id;

        if (!customerId) {
            return Response.json({
                tier: 'free',
                status: 'active',
                currentPeriodStart: null,
                currentPeriodEnd: null
            });
        }

        // Fetch active subscriptions
        const subscriptions = await stripe.subscriptions.list({
            customer: customerId,
            status: 'active',
            expand: ['data.items.data.price.product'],
            limit: 1
        });

        if (subscriptions.data.length === 0) {
            return Response.json({
                tier: 'free',
                status: 'inactive'
            });
        }

        const subscription = subscriptions.data[0];
        const product = subscription.items.data[0].price.product;

        return Response.json({
            subscriptionId: subscription.id,
            tier: product.metadata?.tier || 'free',
            status: subscription.status,
            currentPeriodStart: new Date(subscription.current_period_start * 1000).toISOString(),
            currentPeriodEnd: new Date(subscription.current_period_end * 1000).toISOString(),
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
            productName: product.name
        });
    } catch (error) {
        console.error('Error getting subscription:', error);
        return Response.json(
            { error: error.message },
            { status: 500 }
        );
    }
});