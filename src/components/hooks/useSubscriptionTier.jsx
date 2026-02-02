import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

export default function useSubscriptionTier() {
    const [tier, setTier] = useState('free');
    const [subscription, setSubscription] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadSubscription();
    }, []);

    const loadSubscription = async () => {
        try {
            const isAuth = await base44.auth.isAuthenticated();
            if (!isAuth) {
                setTier('free');
                setLoading(false);
                return;
            }

            const response = await base44.functions.invoke('getCurrentSubscription', {});
            setSubscription(response.data);
            setTier(response.data.tier || 'free');
        } catch (error) {
            console.error('Error loading subscription:', error);
            setTier('free');
        } finally {
            setLoading(false);
        }
    };

    const hasFeature = (feature) => {
        const tierFeatures = {
            free: ['basic'],
            starter: ['basic', 'winter_service'],
            pro: ['basic', 'winter_service', 'ki_access', 'customer_portal'],
            business: ['basic', 'winter_service', 'ki_access', 'customer_portal', 'api_access']
        };

        return (tierFeatures[tier] || []).includes(feature);
    };

    const refresh = async () => {
        await loadSubscription();
    };

    return {
        tier,
        subscription,
        loading,
        hasFeature,
        refresh,
        isProOrHigher: tier === 'pro' || tier === 'business',
        isBusinessTier: tier === 'business'
    };
}