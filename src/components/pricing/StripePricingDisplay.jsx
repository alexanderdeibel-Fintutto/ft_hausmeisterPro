import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function StripePricingDisplay() {
  const [pricing, setPricing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPricing();
  }, []);

  const loadPricing = async () => {
    try {
      setLoading(true);
      
      const { data: prices, error: priceError } = await supabase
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

      if (priceError) throw priceError;

      // Gruppiere nach Tier
      const pricingByTier = {};
      prices?.forEach(price => {
        const tier = price.tier_name || 'free';
        if (!pricingByTier[tier]) {
          pricingByTier[tier] = {
            tier: tier,
            product: price.stripe_products?.name,
            description: price.stripe_products?.description,
            prices: []
          };
        }
        pricingByTier[tier].prices.push({
          id: price.id,
          priceId: price.stripe_price_id,
          amount: (price.amount / 100).toFixed(2),
          currency: price.currency?.toUpperCase() || 'EUR',
          billingPeriod: price.billing_period
        });
      });

      setPricing(pricingByTier);
      setError(null);
    } catch (err) {
      console.error('Error loading pricing:', err);
      setError('Preise konnten nicht geladen werden');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="space-y-3 animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-4 border-red-200 bg-red-50">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-red-900">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={loadPricing}
              className="mt-2"
            >
              Erneut versuchen
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  if (!pricing || Object.keys(pricing).length === 0) {
    return (
      <Card className="p-6 text-center">
        <p className="text-gray-500">Keine Preise konfiguriert</p>
      </Card>
    );
  }

  const tierOrder = ['free', 'starter', 'pro', 'business'];
  const sortedTiers = tierOrder.filter(t => pricing[t]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-2">HausmeisterPro Pläne</h2>
        <p className="text-sm text-gray-600">Aktuelle Stripe Konfiguration</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {sortedTiers.map(tierKey => {
          const tier = pricing[tierKey];
          const isPopular = tierKey === 'pro';

          return (
            <div key={tierKey} className="relative">
              {isPopular && (
                <Badge className="absolute -top-3 left-4 bg-emerald-600">
                  Beliebt
                </Badge>
              )}
              <Card
                className={`p-4 h-full flex flex-col ${
                  isPopular ? 'ring-2 ring-emerald-500 shadow-lg' : ''
                }`}
              >
                <div>
                  <h3 className="font-bold text-gray-900 capitalize mb-1">
                    {tier.tier}
                  </h3>
                  {tier.description && (
                    <p className="text-xs text-gray-600 mb-3">{tier.description}</p>
                  )}
                </div>

                <div className="space-y-2 mb-4">
                  {tier.prices.map(price => (
                    <div key={price.id} className="text-sm">
                      <div className="font-semibold text-gray-900">
                        {price.amount} {price.currency}
                      </div>
                      <div className="text-xs text-gray-600">
                        pro {price.billingPeriod === 'month' ? 'Monat' : 'Jahr'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Stripe ID: {price.priceId?.slice(0, 20)}...
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-auto">
                  <Button
                    disabled
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Aktiv
                  </Button>
                </div>
              </Card>
            </div>
          );
        })}
      </div>

      <Card className="p-4 bg-blue-50 border-blue-200">
        <p className="text-sm text-blue-900">
          <strong>Hinweis:</strong> Diese Preise werden dynamisch aus der Supabase
          Tabelle <code className="bg-blue-100 px-1 rounded">stripe_prices</code> geladen.
          Änderungen im Stripe Dashboard werden automatisch synchronisiert.
        </p>
      </Card>
    </div>
  );
}