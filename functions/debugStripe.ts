import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const stripe = await import('npm:stripe@14.0.0').then(m => new m.default(Deno.env.get('STRIPE_SECRET_KEY')));

        // List all products
        const products = await stripe.products.list({ limit: 100 });
        console.log('All Stripe Products:', products.data.map(p => ({
            id: p.id,
            name: p.name,
            metadata: p.metadata
        })));

        // List all prices
        const prices = await stripe.prices.list({
            expand: ['data.product'],
            limit: 100
        });
        console.log('All Stripe Prices:', prices.data.map(p => ({
            id: p.id,
            productName: p.product?.name,
            productMetadata: p.product?.metadata,
            amount: p.unit_amount,
            currency: p.currency,
            interval: p.recurring?.interval,
            active: p.active
        })));

        return Response.json({
            productsCount: products.data.length,
            pricesCount: prices.data.length,
            products: products.data.map(p => ({
                id: p.id,
                name: p.name,
                metadata: p.metadata
            })),
            prices: prices.data.map(p => ({
                id: p.id,
                productName: p.product?.name,
                productId: p.product?.id,
                productMetadata: p.product?.metadata,
                amount: p.unit_amount,
                currency: p.currency,
                interval: p.recurring?.interval,
                active: p.active
            }))
        });
    } catch (error) {
        console.error('Debug error:', error);
        return Response.json(
            { error: error.message, stack: error.stack },
            { status: 500 }
        );
    }
});