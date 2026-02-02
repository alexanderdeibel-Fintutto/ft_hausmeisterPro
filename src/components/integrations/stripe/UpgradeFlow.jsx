import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import PaymentMethodSelector from '../../payments/PaymentMethodSelector';

export default function UpgradeFlow({ tier, isOpen, onClose, onSuccess }) {
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);

  const handleUpgrade = async () => {
    if (!paymentMethod) {
      setError('Bitte wählen Sie eine Zahlungsmethode');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      console.log('Initiating upgrade:', { tier: tier.name, paymentMethod });
      
      const response = await base44.functions.invoke('createCheckoutSession', {
        tier: tier.name.toLowerCase(),
        payment_method: paymentMethod
      });

      console.log('Checkout response:', response);

      if (response.data?.url) {
        toast.success('Weiterleitung zu Checkout...');
        window.location.href = response.data.url;
      } else if (response.data?.error) {
        throw new Error(response.data.error);
      } else {
        throw new Error('Checkout-URL nicht erhalten');
      }
    } catch (err) {
      console.error('Upgrade error:', err);
      const errorMsg = err.response?.data?.error || err.message || 'Fehler beim Checkout';
      setError(errorMsg);
      toast.error(`Fehler: ${errorMsg}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            Upgrade zu {tier?.name}
          </DialogTitle>
          <DialogDescription>
            Wählen Sie Ihre Zahlungsmethode und schließen Sie das Upgrade ab
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Plan Summary */}
          {tier && (
            <Card className="bg-gradient-to-br from-pink-50 to-orange-50">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{tier.name} Plan</h3>
                    <p className="text-sm text-gray-600">{tier.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">€{tier.price.toFixed(2)}</div>
                    <div className="text-xs text-gray-600">pro Monat</div>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t">
                  {tier.features?.slice(0, 3).map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                      <span>{feature.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Payment Method Selection */}
          <PaymentMethodSelector 
            onSelect={setPaymentMethod}
            selected={paymentMethod}
          />

          {/* Error Alert */}
          {error && (
            <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-red-900">Fehler</h4>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={onClose}
              variant="outline"
              disabled={isProcessing}
              className="flex-1"
            >
              Abbrechen
            </Button>
            <Button
              onClick={handleUpgrade}
              disabled={isProcessing || !paymentMethod}
              className="flex-1 bg-pink-600 hover:bg-pink-700"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Wird verarbeitet...
                </>
              ) : (
                'Jetzt Upgraden'
              )}
            </Button>
          </div>

          <p className="text-xs text-gray-500 text-center">
            Durch das Klicken auf „Jetzt Upgraden" akzeptieren Sie unsere{' '}
            <button className="text-pink-600 hover:underline">Zahlungsbedingungen</button>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}