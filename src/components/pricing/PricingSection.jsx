import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import PricingCard from './PricingCard';
import { Card } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

export default function PricingSection({ onSelectTier }) {
  const [pricing, setPricing] = useState(null);
  const [crossSell, setCrossSell] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [billingPeriod, setBillingPeriod] = useState('monthly');

  useEffect(() => {
    loadPricingData();
  }, []);

  const loadPricingData = async () => {
    try {
      setLoading(true);
      const { data } = await base44.functions.invoke('loadPricing', {
        appId: 'hausmeisterpro',
        crossSell: true
      });
      
      if (!data) {
        setError('Preise konnten nicht geladen werden.');
        return;
      }

      setPricing(data.pricing);
      setCrossSell(data.crossSell);
    } catch (err) {
      console.error('Error loading pricing:', err);
      setError('Ein Fehler ist beim Laden der Preise aufgetreten.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-6 bg-red-50 border-red-200">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-900">Fehler beim Laden</h3>
            <p className="text-sm text-red-800 mt-1">{error}</p>
            <button 
              onClick={loadPricingData}
              className="text-sm text-red-600 hover:text-red-700 font-medium mt-2"
            >
              Erneut versuchen
            </button>
          </div>
        </div>
      </Card>
    );
  }

  if (!pricing || pricing.length === 0) {
    return <p className="text-center text-gray-500">Keine Preise verfügbar</p>;
  }

  // Filterung nach Billing-Period (falls mehrere Preise pro Tier)
  const displayPricing = billingPeriod === 'yearly' 
    ? pricing.filter(t => t.yearly_price !== undefined)
    : pricing;

  return (
    <div className="space-y-8">
      {/* Billing Period Toggle */}
      <div className="flex justify-center gap-4">
        <button
          onClick={() => setBillingPeriod('monthly')}
          className={`px-6 py-2 rounded-lg font-medium transition-all ${
            billingPeriod === 'monthly'
              ? 'bg-emerald-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Monatlich
        </button>
        <button
          onClick={() => setBillingPeriod('yearly')}
          className={`px-6 py-2 rounded-lg font-medium transition-all ${
            billingPeriod === 'yearly'
              ? 'bg-emerald-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Jährlich <span className="text-xs ml-1">(Spare bis 20%)</span>
        </button>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {displayPricing.map((tier) => (
          <PricingCard
            key={tier.id}
            tier={tier}
            isPopular={tier.is_popular}
            onSelect={onSelectTier}
          />
        ))}
      </div>

      {/* Cross-Sell Recommendations */}
      {crossSell && Object.keys(crossSell).length > 0 && (
        <div className="mt-12 pt-8 border-t">
          <h3 className="text-xl font-bold text-gray-900 mb-6">
            💡 Du könntest auch interessiert sein...
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(crossSell).map(([appId, app]) => (
              <Card key={appId} className="p-4 hover:shadow-md transition-all">
                <h4 className="font-semibold text-gray-900">{app.product_name}</h4>
                <p className="text-sm text-gray-600 mt-1">{app.description}</p>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-lg font-bold text-emerald-600">
                    {app.monthly_price === 0 ? 'Kostenlos' : `€${app.monthly_price}`}
                  </span>
                  {app.monthly_price > 0 && <span className="text-xs text-gray-600">/Monat</span>}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}