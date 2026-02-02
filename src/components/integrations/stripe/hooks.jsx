import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { getSubscriptionStatus } from './api';

const SubscriptionContext = createContext(null);

export function SubscriptionProvider({ children, userEmail }) {
  const [subscription, setSubscription] = useState({
    tier: 'free',
    kiAccess: false,
    hasBundle: false,
    isLoading: true,
    subscriptions: [],
    activeApps: []
  });

  const loadSubscription = useCallback(async () => {
    if (!userEmail) {
      setSubscription(prev => ({ ...prev, isLoading: false }));
      return;
    }

    try {
      const status = await getSubscriptionStatus(userEmail);
      setSubscription({
        tier: status.tier || 'free',
        kiAccess: status.ki_access || false,
        hasBundle: status.has_bundle || false,
        isLoading: false,
        subscriptions: status.subscriptions || [],
        activeApps: status.active_apps || [],
        customerId: status.customer_id
      });
    } catch (error) {
      console.error('Failed to load subscription:', error);
      setSubscription(prev => ({ ...prev, isLoading: false }));
    }
  }, [userEmail]);

  useEffect(() => {
    loadSubscription();
  }, [loadSubscription]);

  return (
    <SubscriptionContext.Provider value={{ ...subscription, refresh: loadSubscription }}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    return {
      tier: 'free',
      kiAccess: false,
      hasBundle: false,
      isLoading: false,
      subscriptions: [],
      activeApps: [],
      refresh: () => {}
    };
  }
  return context;
}

export function useFeatureAccess(feature) {
  const { tier, hasBundle } = useSubscription();
  const featureMap = {
    'ki': hasBundle || tier === 'pro' || tier === 'business',
    'kundenportal': hasBundle || tier === 'pro' || tier === 'business',
    'api': hasBundle || tier === 'business'
  };
  return featureMap[feature] || false;
}

export function useKIAccess() {
  return useFeatureAccess('ki');
}

export function useObjectLimit() {
  const { tier } = useSubscription();
  const limits = {
    free: 3,
    starter: 25,
    pro: 100,
    business: Infinity
  };
  return limits[tier] || 3;
}

export function usePrices() {
  const { subscriptions } = useSubscription();
  return subscriptions;
}