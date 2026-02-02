import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabaseUrl = 'https://aaefocdqgdgexkcrjhks.supabase.co';

// Cache mit 5 Minuten TTL
let pricingCache = null;
let cacheTimestamp = null;
const CACHE_TTL = 5 * 60 * 1000; // 5 Minuten

Deno.serve(async (req) => {
  try {
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY');
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { appId, crossSell } = await req.json();

    // Cache prüfen
    if (pricingCache && cacheTimestamp && Date.now() - cacheTimestamp < CACHE_TTL) {
      return Response.json(pricingCache);
    }

    // Eigene App-Preise laden
    const { data, error } = await supabase
      .from('v_app_pricing')
      .select('*')
      .eq('app_id', appId || 'hausmeisterpro')
      .eq('livemode', true)
      .order('sort_order');

    if (error) {
      console.error('Pricing load error:', error);
      return Response.json({ error: 'Preise konnten nicht geladen werden' }, { status: 500 });
    }

    // Mit Ersparnis-Berechnung anreichern
    const enriched = data.map(tier => ({
      ...tier,
      savingsPercent: tier.monthly_price && tier.yearly_price 
        ? Math.round((1 - tier.yearly_price / (tier.monthly_price * 12)) * 100)
        : 0,
      monthlyFormatted: tier.monthly_price ? `€${tier.monthly_price.toFixed(2)}` : 'Kostenlos',
      yearlyFormatted: tier.yearly_price ? `€${tier.yearly_price.toFixed(2)}` : 'Kostenlos'
    }));

    // Cross-Sell Daten laden wenn gewünscht
    let crossSellData = null;
    if (crossSell) {
      // Lade Apps die für diese App cross-sell sind
      const { data: crossSellApps } = await supabase
        .from('fintutto_apps')
        .select('app_id')
        .contains('cross_sell_for', [appId || 'hausmeisterpro'])
        .eq('active', true)
        .limit(5);
      
      if (crossSellApps && crossSellApps.length > 0) {
        const appIds = crossSellApps.map(app => app.app_id);
        
        const { data: crossSellPricing } = await supabase
          .from('v_app_pricing')
          .select('*')
          .in('app_id', appIds)
          .eq('livemode', true)
          .order('sort_order')
          .limit(3);
        
        crossSellData = crossSellPricing;
      }
    }

    const result = { pricing: enriched, crossSell: crossSellData };
    
    // Cache aktualisieren
    pricingCache = result;
    cacheTimestamp = Date.now();

    return Response.json(result);
  } catch (error) {
    console.error('Error loading pricing:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});