import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import PricingSection from '../components/pricing/PricingSection';
import { createPageUrl } from '../utils';

export default function Pricing() {
  const [selectedTier, setSelectedTier] = useState(null);

  const handleSelectTier = async (tier) => {
    if (tier.monthly_price === 0) {
      // Für kostenlosen Plan: Redirect zur Dashboard
      window.location.href = createPageUrl('HausmeisterDashboard');
      return;
    }

    // Für bezahlte Pläne: Checkout starten
    try {
      const { data } = await base44.functions.invoke('createStripeCheckout', {
        priceId: tier.monthly_price_id,
        successUrl: window.location.origin + createPageUrl('UpgradeSuccess'),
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            HausmeisterPro Pläne
          </h1>
          <p className="text-xl text-gray-600">
            Wähle den perfekten Plan für dein Facility Management
          </p>
        </div>

        <PricingSection onSelectTier={handleSelectTier} />

        <div className="mt-16 bg-white rounded-2xl p-8 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Häufig gestellte Fragen</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-gray-900">Kann ich jederzeit upgraden oder downgraden?</h3>
              <p className="text-gray-600 mt-2">Ja, jederzeit! Deine Abrechnung wird automatisch angepasst.</p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900">Kostet der Starter Plan wirklich nichts?</h3>
              <p className="text-gray-600 mt-2">Ja, der Starter Plan ist komplett kostenfrei und unbegrenzt. Upgrade auf Pro für erweiterte Features.</p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900">Welche Zahlungsarten akzeptiert ihr?</h3>
              <p className="text-gray-600 mt-2">Wir akzeptieren alle gängigen Kreditkarten, Lastschrift und weitere Zahlungsmethoden via Stripe.</p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900">Gibt es eine kostenlose Testphase?</h3>
              <p className="text-gray-600 mt-2">Mit dem Starter Plan hast du bereits Zugriff auf alle Basis-Features. Probiere es einfach aus!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}