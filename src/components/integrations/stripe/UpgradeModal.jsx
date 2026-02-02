import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Zap, Sparkles, Crown, Building, Star, Check, Loader2 } from 'lucide-react';
import { getStripePrices, redirectToCheckout } from './api';
import { useSubscription } from './hooks';

const TIER_INFO = {
  starter: {
    icon: Zap,
    color: 'yellow',
    name: 'Starter',
    description: 'Perfekt für den Einstieg'
  },
  basic: {
    icon: Sparkles,
    color: 'blue',
    name: 'Basic',
    description: 'Für kleine Portfolios'
  },
  pro: {
    icon: Crown,
    color: 'purple',
    name: 'Pro',
    description: 'Für professionelle Vermieter'
  },
  premium: {
    icon: Crown,
    color: 'amber',
    name: 'Premium',
    description: 'Maximale Funktionen'
  },
  business: {
    icon: Building,
    color: 'gray',
    name: 'Business',
    description: 'Für große Portfolios'
  },
  bundle: {
    icon: Star,
    color: 'orange',
    name: 'Bundle',
    description: 'Alles inklusive'
  }
};

const COLOR_CLASSES = {
  yellow: 'bg-yellow-50 border-yellow-200 text-yellow-900',
  blue: 'bg-blue-50 border-blue-200 text-blue-900',
  purple: 'bg-purple-50 border-purple-200 text-purple-900',
  amber: 'bg-amber-50 border-amber-200 text-amber-900',
  gray: 'bg-gray-50 border-gray-200 text-gray-900',
  orange: 'bg-orange-50 border-orange-200 text-orange-900'
};

export default function UpgradeModal({ 
  isOpen, 
  onClose, 
  appId, 
  showBundle = true, 
  highlightTier = "pro" 
}) {
  const [billingInterval, setBillingInterval] = useState('month');
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(null);
  const { tier: currentTier, userEmail } = useSubscription();

  useEffect(() => {
    if (isOpen) {
      loadPrices();
    }
  }, [isOpen, appId]);

  const loadPrices = async () => {
    setLoading(true);
    try {
      const products = await getStripePrices(appId);
      setPrices(products);
    } catch (error) {
      console.error('Failed to load prices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async (priceId, tier) => {
    setCheckoutLoading(tier);
    try {
      await redirectToCheckout(priceId, userEmail, { 
        appId,
        metadata: { tier }
      });
    } catch (error) {
      console.error('Checkout error:', error);
      setCheckoutLoading(null);
    }
  };

  const filteredPrices = prices.filter(p => {
    if (!showBundle && p.tier === 'bundle') return false;
    return true;
  });

  const yearlyDiscount = 17;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold text-center mb-2">
            Wähle deinen Plan
          </DialogTitle>
          <p className="text-center text-gray-600">
            Starte noch heute und spare mit dem Jahresplan
          </p>
        </DialogHeader>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-3 my-6">
          <Button
            variant={billingInterval === 'month' ? 'default' : 'outline'}
            onClick={() => setBillingInterval('month')}
          >
            Monatlich
          </Button>
          <Button
            variant={billingInterval === 'year' ? 'default' : 'outline'}
            onClick={() => setBillingInterval('year')}
            className="relative"
          >
            Jährlich
            <Badge className="absolute -top-2 -right-2 bg-green-500 text-white">
              -{yearlyDiscount}%
            </Badge>
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPrices
              .filter(p => p.interval === billingInterval)
              .map((price) => {
                const tierInfo = TIER_INFO[price.tier] || TIER_INFO.starter;
                const Icon = tierInfo.icon;
                const isCurrentPlan = currentTier === price.tier;
                const isHighlighted = price.tier === highlightTier;

                return (
                  <Card
                    key={price.id}
                    className={`p-6 relative ${
                      isHighlighted ? 'border-2 border-purple-500 shadow-xl' : ''
                    } ${isCurrentPlan ? 'opacity-75' : ''}`}
                  >
                    {isHighlighted && (
                      <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600">
                        Empfohlen
                      </Badge>
                    )}
                    
                    {isCurrentPlan && (
                      <Badge className="absolute -top-3 right-4 bg-green-600">
                        Aktueller Plan
                      </Badge>
                    )}

                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${COLOR_CLASSES[tierInfo.color]}`}>
                      <Icon className="w-6 h-6" />
                    </div>

                    <h3 className="text-2xl font-bold mb-1">{tierInfo.name}</h3>
                    <p className="text-sm text-gray-600 mb-4">{tierInfo.description}</p>

                    <div className="mb-6">
                      <div className="text-4xl font-bold">
                        {(price.amount / 100).toFixed(2)}€
                      </div>
                      <div className="text-sm text-gray-600">
                        pro {billingInterval === 'month' ? 'Monat' : 'Jahr'}
                      </div>
                      {billingInterval === 'year' && (
                        <div className="text-xs text-green-600 mt-1">
                          Spare {yearlyDiscount}% gegenüber monatlich
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 mb-6">
                      {price.features?.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>

                    <Button
                      className="w-full"
                      disabled={isCurrentPlan || checkoutLoading === price.tier}
                      onClick={() => handleCheckout(price.id, price.tier)}
                      variant={isHighlighted ? 'default' : 'outline'}
                    >
                      {checkoutLoading === price.tier ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Wird geladen...
                        </>
                      ) : isCurrentPlan ? (
                        'Dein aktueller Plan'
                      ) : (
                        'Jetzt upgraden'
                      )}
                    </Button>
                  </Card>
                );
              })}
          </div>
        )}

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>✓ 14 Tage Geld-zurück-Garantie</p>
          <p>✓ Jederzeit kündbar</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}