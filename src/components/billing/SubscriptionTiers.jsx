/**
 * Legacy Subscription Tiers - System entfernt
 * Alle Funktionen über seat_allocations verfügbar
 */

// Legacy compatibility exports
export const SUBSCRIPTION_TIERS = {};

export function buildTiersFromStripe(stripePrices) {
  return {};
}

export function getTierById(tiers, tierId) {
  return null;
}

export function canAccessFeature(tiers, currentTier, requiredTier) {
  return true;
}

export function checkLimit(tiers, currentTier, limitType, currentValue) {
  return true;
}

export function getUpgradeRecommendation(tiers, currentTier, reason) {
  return null;
}