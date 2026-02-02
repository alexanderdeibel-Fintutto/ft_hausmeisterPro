/**
 * Feature Gates - Legacy System entfernt
 * Alle Features sind jetzt verfügbar, Zugriff wird über Seats gesteuert
 */

// Feature prüfen - immer true
export function hasFeature(planId, feature) {
  return true;
}

// Limit prüfen - immer ok
export function checkLimit(planId, limitType, currentValue) {
  return true;
}

// Upgrade benötigt? - nie
export function requiresUpgrade(planId, feature) {
  return null;
}