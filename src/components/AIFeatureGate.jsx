import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export function AIFeatureGate({ featureKey, children }) {
  const [allowed, setAllowed] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccess();
  }, [featureKey]);

  async function checkAccess() {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const [settings, logs] = await Promise.all([
        base44.entities.AISettings.list(),
        base44.entities.AIUsageLog.filter?.({
          created_date: { $gte: startOfMonth.toISOString() }
        }).catch(() => [])
      ]);

      const aiSettings = settings?.[0];
      if (!aiSettings?.is_enabled) {
        setAllowed(false);
        setLoading(false);
        return;
      }

      // Check budget
      const totalCost = logs?.reduce((sum, l) => sum + (l.cost_eur || 0), 0) || 0;
      const budgetExceeded = totalCost >= (aiSettings.monthly_budget_eur || 50);

      // Check feature-specific subscription
      if (featureKey) {
        const features = await base44.entities.AIFeatureConfig.list();
        const feature = features?.find(f => f.feature_key === featureKey);
        
        if (feature && !feature.is_enabled) {
          setAllowed(false);
          setLoading(false);
          return;
        }
      }

      setAllowed(!budgetExceeded);
    } catch (e) {
      console.error('Error checking AI feature access:', e);
      setAllowed(true); // Fail open
    } finally {
      setLoading(false);
    }
  }

  if (loading) return children; // Show while loading

  if (!allowed) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          KI-Features sind derzeit nicht verfügbar. Monatliches Budget wurde überschritten oder Feature ist deaktiviert.
        </AlertDescription>
      </Alert>
    );
  }

  return children;
}