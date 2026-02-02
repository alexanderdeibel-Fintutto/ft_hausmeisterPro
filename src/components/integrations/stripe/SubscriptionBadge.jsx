import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Zap, Sparkles, Crown, Building, Star } from 'lucide-react';
import { useSubscription } from './hooks';

const TIER_CONFIG = {
  free: {
    icon: null,
    color: 'bg-gray-100 text-gray-800',
    label: 'Free'
  },
  starter: {
    icon: Zap,
    color: 'bg-yellow-100 text-yellow-800',
    label: 'Starter'
  },
  basic: {
    icon: Sparkles,
    color: 'bg-blue-100 text-blue-800',
    label: 'Basic'
  },
  pro: {
    icon: Crown,
    color: 'bg-purple-100 text-purple-800',
    label: 'Pro'
  },
  premium: {
    icon: Crown,
    color: 'bg-amber-100 text-amber-800',
    label: 'Premium'
  },
  business: {
    icon: Building,
    color: 'bg-gray-100 text-gray-800',
    label: 'Business'
  },
  bundle: {
    icon: Star,
    color: 'bg-orange-100 text-orange-800',
    label: 'Bundle'
  }
};

export default function SubscriptionBadge({ showIcon = true, className = "" }) {
  const { tier, hasBundle, loading } = useSubscription();

  if (loading) {
    return (
      <Badge className={`animate-pulse bg-gray-200 ${className}`}>
        ...
      </Badge>
    );
  }

  const displayTier = hasBundle ? 'bundle' : tier;
  const config = TIER_CONFIG[displayTier] || TIER_CONFIG.free;
  const Icon = config.icon;

  return (
    <Badge className={`${config.color} ${className}`}>
      {showIcon && Icon && <Icon className="w-3 h-3 mr-1" />}
      {config.label}
    </Badge>
  );
}