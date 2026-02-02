import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://aaefocdqgdgexkcrjhks.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZWZvY2RxZ2RnZXhrY3JqaGtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3NjA0NzAsImV4cCI6MjA4NDMzNjQ3MH0.qsLTEZo7shbafWY9w4Fo7is9GDW-1Af1wup_iCy2vVQ'
);

Deno.serve(async (req) => {
  try {
    // Lade Stripe-Preise für HausmeisterPro
    const { data: prices, error } = await supabase
      .from('stripe_prices')
      .select(`
        id,
        stripe_price_id,
        amount,
        currency,
        billing_period,
        active,
        tier_name,
        stripe_products (
          id,
          stripe_product_id,
          name,
          description,
          app_id,
          metadata
        )
      `)
      .eq('stripe_products.app_id', 'hausmeisterpro')
      .eq('active', true)
      .order('amount', { ascending: true });

    if (error) {
      return Response.json({ 
        error: 'Failed to fetch prices', 
        details: error.message 
      }, { status: 500 });
    }

    // Gruppiere nach Tier
    const pricingByTier = {};
    
    prices?.forEach(price => {
      const tier = price.tier_name || 'unknown';
      if (!pricingByTier[tier]) {
        pricingByTier[tier] = {
          tier: tier,
          product: price.stripe_products?.name,
          prices: []
        };
      }
      
      pricingByTier[tier].prices.push({
        priceId: price.stripe_price_id,
        amount: (price.amount / 100).toFixed(2), // In Euro umrechnen
        currency: price.currency?.toUpperCase(),
        billingPeriod: price.billing_period,
        description: price.stripe_products?.description,
        metadata: price.stripe_products?.metadata
      });
    });

    return Response.json({
      app: 'hausmeisterpro',
      timestamp: new Date().toISOString(),
      tiers: Object.values(pricingByTier),
      raw_prices: prices
    }, { 
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});