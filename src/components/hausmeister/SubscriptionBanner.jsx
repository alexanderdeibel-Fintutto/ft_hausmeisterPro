import React from 'react';
import { Link } from 'react-router-dom';
import { Crown, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSubscription } from '../integrations/stripe';
import { createPageUrl } from '../../utils';

export default function SubscriptionBanner() {
  const { tier, isLoading, subscriptions } = useSubscription();

  if (isLoading) return null;

  const tierNames = {
    free: 'Kostenlos',
    starter: 'Starter',
    pro: 'Pro',
    business: 'Business'
  };

  const tierColors = {
    free: 'bg-gray-100 text-gray-800',
    starter: 'bg-blue-100 text-blue-800',
    pro: 'bg-purple-100 text-purple-800',
    business: 'bg-amber-100 text-amber-800'
  };

  const currentPlan = subscriptions?.[0];

  // Zeige Upgrade-Banner nur für Free-Nutzer
  if (tier === 'free') {
    return (
      <Card className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold">Schalte alle Features frei</p>
              <p className="text-sm text-white/90">Starte mit Pro und nutze KI, Winterdienst & mehr</p>
            </div>
          </div>
          <Link to={createPageUrl('Pricing')}>
            <Button variant="secondary" size="sm" className="bg-white text-emerald-600 hover:bg-gray-100">
              <Crown className="w-4 h-4 mr-2" />
              Upgrade
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  // Zeige aktuellen Plan für zahlende Kunden
  return (
    <Card className="p-4 mb-6 bg-white border-2 border-emerald-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
            <Crown className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-900">
                {currentPlan?.product_name || tierNames[tier]}
              </span>
              <Badge className={tierColors[tier]}>
                {tierNames[tier]}
              </Badge>
            </div>
            {currentPlan?.renews_at && (
              <p className="text-xs text-gray-600 mt-1">
                Verlängert sich am {new Date(currentPlan.renews_at).toLocaleDateString('de-DE')}
              </p>
            )}
          </div>
        </div>
        <Link to={createPageUrl('Settings')}>
          <Button variant="outline" size="sm">
            Verwalten
          </Button>
        </Link>
      </div>
    </Card>
  );
}