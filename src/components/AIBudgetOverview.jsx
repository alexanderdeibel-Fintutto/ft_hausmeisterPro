import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingDown } from 'lucide-react';

export function AIBudgetOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      // Aktuellen Monat berechnen
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      // Usage-Logs laden mit optimierter Query
      const logs = await base44.entities.AIUsageLog.filter?.({
        created_date: { $gte: startOfMonth.toISOString() }
      }).catch(() => []) || [];
      const thisMonthLogs = logs.filter(l => l.feature !== 'budget_reset') || [];
      
      // Settings laden
      const settings = await base44.entities.AISettings.list();
      const aiSettings = settings?.[0] || { monthly_budget_eur: 50 };

      // Aggregieren
      const totalRequests = thisMonthLogs.length;
      const totalTokens = thisMonthLogs.reduce((sum, l) => sum + (l.input_tokens || 0) + (l.output_tokens || 0), 0);
      const totalCost = thisMonthLogs.reduce((sum, l) => sum + (l.cost_eur || 0), 0);
      const totalWithoutCache = thisMonthLogs.reduce((sum, l) => sum + (l.cost_without_cache_eur || 0), 0);
      const savings = totalWithoutCache - totalCost;
      const savingsPercent = totalWithoutCache > 0 ? Math.round((savings / totalWithoutCache) * 100) : 0;
      
      setStats({
        requests: totalRequests,
        tokens: totalTokens,
        cost: Math.round(totalCost * 100) / 100,
        budget: aiSettings.monthly_budget_eur || 50,
        percent: Math.round((totalCost / (aiSettings.monthly_budget_eur || 50)) * 100),
        savings: Math.round(savings * 100) / 100,
        savingsPercent,
      });
    } catch (e) {
      console.error("Failed to load AI stats:", e);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="text-center py-4">Lade Statistiken...</div>;
  if (!stats) return <div className="text-center py-4 text-muted-foreground">Keine Daten verfügbar</div>;

  const progressColor = stats.percent < 70 ? "bg-green-500" : stats.percent < 90 ? "bg-yellow-500" : "bg-red-500";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          📊 Übersicht diesen Monat
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold">{stats.requests.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Anfragen</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{(stats.tokens / 1000).toFixed(0)}K</div>
            <div className="text-sm text-muted-foreground">Tokens</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">€{stats.cost.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">Kosten</div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium">{stats.percent}% vom Budget</span>
            <span className="text-muted-foreground">€{stats.cost.toFixed(2)} / €{stats.budget.toFixed(2)}</span>
          </div>
          <Progress value={Math.min(stats.percent, 100)} className="h-2" />
        </div>
        
        {stats.savings > 0 && (
          <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-3 rounded">
            <TrendingDown className="w-4 h-4" />
            Ersparnis durch Caching: €{stats.savings.toFixed(2)} ({stats.savingsPercent}%)
          </div>
        )}
      </CardContent>
    </Card>
  );
}