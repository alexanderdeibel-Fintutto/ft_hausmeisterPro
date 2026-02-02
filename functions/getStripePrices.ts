import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { app_id } = new URL(req.url).searchParams;

        if (!app_id) {
            return Response.json({ error: 'app_id required' }, { status: 400 });
        }

        const stripe = await import('npm:stripe@14.0.0').then(m => new m.default(Deno.env.get('STRIPE_SECRET_KEY')));

        // Fetch all prices for the app
        const prices = await stripe.prices.list({
            expand: ['data.product'],
            limit: 100
        });

        // Filter by app_id metadata
        const appPrices = prices.data
            .filter(price => price.product?.metadata?.app_id === app_id)
            .map(price => ({
                id: price.id,
                productId: price.product.id,
                productName: price.product.name,
                tier: price.product.metadata?.tier,
                amount: price.unit_amount,
                currency: price.currency,
                interval: price.recurring?.interval,
                active: price.active,
                productMetadata: price.product.metadata
            }))
            .sort((a, b) => {
                const tierOrder = { free: 0, starter: 1, pro: 2, business: 3 };
                return tierOrder[a.tier] - tierOrder[b.tier];
            });

        return Response.json({
            success: true,
            prices: appPrices,
            count: appPrices.length
        });
    } catch (error) {
        console.error('Error fetching Stripe prices:', error);
        return Response.json(
            { error: error.message },
            { status: 500 }
        );
    }
});