import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const stripe = await import('npm:stripe@14.0.0').then(m => new m.default(Deno.env.get('STRIPE_SECRET_KEY')));

        // Create products for HausmeisterPro
        const tiers = [
            {
                name: 'HausmeisterPro Starter',
                tier: 'starter',
                amount: 990, // €9.90
                features: 'basic_management,winter_service,up_to_25_objects'
            },
            {
                name: 'HausmeisterPro Pro',
                tier: 'pro',
                amount: 2990, // €29.90
                features: 'advanced_management,winter_service,ai_assistant,customer_portal,up_to_100_objects'
            },
            {
                name: 'HausmeisterPro Business',
                tier: 'business',
                amount: 7990, // €79.90
                features: 'all_features,unlimited_objects,unlimited_users,api_access'
            }
        ];

        const results = [];

        for (const tierData of tiers) {
            // Create product
            const product = await stripe.products.create({
                name: tierData.name,
                metadata: {
                    app_id: 'hausmeisterpro',
                    tier: tierData.tier,
                    features: tierData.features
                }
            });

            // Create monthly price
            const monthlyPrice = await stripe.prices.create({
                product: product.id,
                unit_amount: tierData.amount,
                currency: 'eur',
                recurring: {
                    interval: 'month'
                },
                metadata: {
                    app_id: 'hausmeisterpro',
                    tier: tierData.tier
                }
            });

            // Create yearly price (20% discount)
            const yearlyAmount = Math.round(tierData.amount * 12 * 0.8);
            const yearlyPrice = await stripe.prices.create({
                product: product.id,
                unit_amount: yearlyAmount,
                currency: 'eur',
                recurring: {
                    interval: 'year'
                },
                metadata: {
                    app_id: 'hausmeisterpro',
                    tier: tierData.tier
                }
            });

            results.push({
                productId: product.id,
                productName: product.name,
                monthlyPriceId: monthlyPrice.id,
                monthlyAmount: tierData.amount,
                yearlyPriceId: yearlyPrice.id,
                yearlyAmount: yearlyAmount
            });
        }

        return Response.json({
            success: true,
            message: 'HausmeisterPro products and prices created',
            products: results
        });
    } catch (error) {
        console.error('Setup error:', error);
        return Response.json(
            { error: error.message },
            { status: 500 }
        );
    }
});