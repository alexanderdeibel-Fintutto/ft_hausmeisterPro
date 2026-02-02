import React from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

export default function PricingCard({ tier, isPopular, onSelect }) {
  return (
    <Card className={`relative p-6 transition-all ${
      isPopular 
        ? 'ring-2 ring-emerald-500 shadow-lg scale-105' 
        : 'hover:shadow-md'
    }`}>
      {isPopular && (
        <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-emerald-500">
          ⭐ Empfohlen
        </Badge>
      )}

      <div className="mb-4">
        <h3 className="text-xl font-bold text-gray-900">{tier.product_name}</h3>
        <p className="text-sm text-gray-600 mt-1">{tier.description}</p>
      </div>

      <div className="mb-6">
        <div className="text-3xl font-bold text-gray-900">
          {tier.monthly_price === 0 || tier.monthly_price === null ? '🆓 Kostenlos' : `€${tier.monthly_price}`}
          {tier.monthly_price > 0 && <span className="text-sm text-gray-600 ml-1">/Monat</span>}
        </div>
        {tier.yearly_price && tier.yearly_price > 0 && tier.yearly_savings_percent && (
          <div className="mt-2">
            <p className="text-sm text-gray-600">
              oder <span className="font-semibold">€{tier.yearly_price}/Jahr</span>
            </p>
            <Badge className="mt-1 bg-green-100 text-green-800 border-green-200">
              {tier.yearly_savings_percent}% sparen
            </Badge>
          </div>
        )}
      </div>

      <Button 
        onClick={() => onSelect(tier)}
        className={`w-full mb-6 ${
          isPopular 
            ? 'bg-emerald-600 hover:bg-emerald-700' 
            : 'bg-gray-900 hover:bg-gray-800'
        }`}
        size="lg"
      >
        {tier.monthly_price === 0 || tier.monthly_price === null ? 'Kostenlos Starten' : 'Jetzt Upgraden'}
      </Button>

      <div className="space-y-2">
        {tier.features && Array.isArray(tier.features) && tier.features.map((feature, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span className="text-sm text-gray-700">{feature}</span>
          </div>
        ))}
      </div>

      {tier.limits && (
        <div className="mt-6 pt-6 border-t">
          <p className="text-xs font-semibold text-gray-600 mb-2">Limits:</p>
          <div className="space-y-1 text-xs text-gray-600">
            {Object.entries(tier.limits).map(([key, value]) => (
              <p key={key}>{key}: {value}</p>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}