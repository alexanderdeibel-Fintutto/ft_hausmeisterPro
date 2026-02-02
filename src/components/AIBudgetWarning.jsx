import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export default function AIBudgetWarning() {
  const [warning, setWarning] = useState(null);

  useEffect(() => {
    checkBudget();
    const interval = setInterval(checkBudget, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  async function checkBudget() {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const [settings, logs] = await Promise.all([
        base44.entities.AISettings.list(),
        base44.entities.AIUsageLog.list()
      ]);

      const aiSettings = settings?.[0];
      if (!aiSettings) return;

      const thisMonthLogs = logs?.filter(l => new Date(l.created_date || l.created_at) >= startOfMonth) || [];
      const totalCost = thisMonthLogs.reduce((sum, l) => sum + (l.cost_eur || 0), 0);
      const budgetPercent = Math.round((totalCost / (aiSettings.monthly_budget_eur || 50)) * 100);

      if (budgetPercent >= 100) {
        setWarning({
          type: 'error',
          message: `⚠️ KI-Budget überschritten (€${totalCost.toFixed(2)} / €${aiSettings.monthly_budget_eur}). Features sind pausiert.`
        });
      } else if (budgetPercent >= aiSettings.budget_warning_threshold) {
        setWarning({
          type: 'warning',
          message: `⚠️ KI-Budget zu ${budgetPercent}% ausgeschöpft (€${totalCost.toFixed(2)} / €${aiSettings.monthly_budget_eur})`
        });
      } else {
        setWarning(null);
      }
    } catch (e) {
      console.error('Error checking budget:', e);
    }
  }

  if (!warning) return null;

  return (
    <Alert variant={warning.type === 'error' ? 'destructive' : 'default'} className="mb-4">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription>{warning.message}</AlertDescription>
    </Alert>
  );
}