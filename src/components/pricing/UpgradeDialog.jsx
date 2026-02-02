import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import PricingCard from './PricingCard';
import { AlertCircle } from 'lucide-react';

export default function UpgradeDialog({ isOpen, onClose, feature = null }) {
  const [pricing, setPricing] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadPricing();
    }
  }, [isOpen]);

  const loadPricing = async () => {
    try {
      const { data } = await base44.functions.invoke('loadPricing', {
        appId: 'hausmeisterpro'
      });
      setPricing(data?.pricing || []);
    } catch (error) {
      console.error('Error loading pricing:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = async (tier) => {
    if (tier.monthly_price === 0) {
      onClose();
      return;
    }

    try {
      const { data } = await base44.functions.invoke('createStripeCheckout', {
        priceId: tier.monthly_price_id,
        successUrl: window.location.origin + '/?upgrade=success',
        cancelUrl: window.location.href
      });

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Checkout error:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Feature freischalten</DialogTitle>
        </DialogHeader>

        {feature && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3 mb-4">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-blue-900">{feature.title}</p>
              <p className="text-sm text-blue-800 mt-1">{feature.description}</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : pricing && pricing.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pricing.map(tier => (
              <PricingCard
                key={tier.id}
                tier={tier}
                isPopular={tier.is_popular}
                onSelect={handleSelect}
              />
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-8">Preise konnten nicht geladen werden</p>
        )}

        <div className="flex justify-end gap-3 mt-6">
          <Button variant="outline" onClick={onClose}>
            Später
          </Button>
          <Button onClick={onClose} className="bg-emerald-600 hover:bg-emerald-700">
            Kostenlos Starten
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}