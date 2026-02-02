import { useState } from 'react';

/**
 * Legacy hook - Subscription-System entfernt
 * Gibt immer leere/null Werte zurück für Kompatibilität
 */
export default function useSubscription() {
    return {
        subscription: null,
        tier: null,
        loading: false,
        customerId: null,
        createCheckout: async () => ({ success: false }),
        manageSubscription: async () => {},
        cancelSubscription: async () => ({ success: false }),
        refetch: async () => {}
    };
}