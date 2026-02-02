/**
 * Legacy Stripe Service - Subscription system removed
 * Kept for compatibility, all functions return dummy values
 */

export const STRIPE_PRICES = {};
export const PLANS = {};

export async function createCheckoutSession(planId) {
  return { 
    success: false, 
    error: 'Subscription system removed - use seat allocations'
  };
}

export async function activatePlan(planId) {
  return { 
    success: false, 
    error: 'Subscription system removed - use seat allocations'
  };
}