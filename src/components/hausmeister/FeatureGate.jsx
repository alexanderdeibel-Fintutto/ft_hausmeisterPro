import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, Crown } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSubscription } from '../integrations/stripe';
import { createPageUrl } from '../../utils';

export default function FeatureGate({ 
  children, 
  requiredTier = 'pro',
  featureName,
  showUpgrade = true 
}) {
  const { tier } = useSubscription();

  const tierHierarchy = {
    free: 0,
    starter: 1,
    pro: 2,
    business: 3
  };

  const hasAccess = tierHierarchy[tier] >= tierHierarchy[requiredTier];

  if (hasAccess) {
    return children;
  }

  if (!showUpgrade) {
    return null;
  }

  const tierNames = {
    starter: 'Starter',
    pro: 'Pro',
    business: 'Business'
  };

  return (
    <Card className="p-8 text-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-md mx-auto">
        <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Lock className="w-8 h-8 text-emerald-600" />
        </div>
        
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Premium Feature
        </h3>
        
        <p className="text-gray-600 mb-4">
          {featureName || 'Diese Funktion'} ist verfügbar ab dem{' '}
          <Badge className="bg-emerald-100 text-emerald-800 ml-1">
            {tierNames[requiredTier]}-Plan
          </Badge>
        </p>

        <Link to={createPageUrl('Pricing')}>
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <Crown className="w-4 h-4 mr-2" />
            Jetzt upgraden
          </Button>
        </Link>
      </div>
    </Card>
  );
}