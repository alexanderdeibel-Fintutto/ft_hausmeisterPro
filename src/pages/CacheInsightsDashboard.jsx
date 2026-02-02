import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingDown, Zap } from 'lucide-react';

export default function CacheInsightsDashboard() {
  const [stats, setStats] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const now = new Date();
      const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const logs = await base44.entities.AIUsageLog.filter({
        created_date: { $gte: last30Days.toISOString() }
      });

      // Calculate daily stats
      const dailyStats = {};
      (logs || []).forEach(log => {
        const date = new Date(log.created_date).toISOString().split('T')[0];
        if (!dailyStats[date]) {
          dailyStats[date] = {
            date,
            totalCost: 0,
            costWithoutCache: 0,
            cacheHits: 0,
            totalRequests: 0,
            cacheReadTokens: 0
          };
        }
        dailyStats[date].totalCost += log.cost_eur || 0;
        dailyStats[date].costWithoutCache += log.cost_without_cache_eur || 0;
        dailyStats[date].cacheReadTokens += log.cache_read_tokens || 0;
        dailyStats[date].totalRequests++;
        if ((log.cache_read_tokens || 0) > 0) dailyStats[date].cacheHits++;
      });

      // Overall stats
      const totalCost = logs?.reduce((sum, l) => sum + (l.cost_eur || 0), 0) || 0;
      const totalWithoutCache = logs?.reduce((sum, l) => sum + (l.cost_without_cache_eur || 0), 0) || 0;
      const totalSavings = totalWithoutCache - totalCost;
      const totalCacheReads = logs?.reduce((sum, l) => sum + (l.cache_read_tokens || 0), 0) || 0;
      const cacheHitRate = logs?.length > 0 ? ((logs.filter(l => (l.cache_read_tokens || 0) > 0).length / logs.length) * 100).toFixed(1) : 0;

      setStats({
        totalCost: totalCost.toFixed(2),
        totalWithoutCache: totalWithoutCache.toFixed(2),
        totalSavings: totalSavings.toFixed(2),
        savingsPercent: totalWithoutCache > 0 ? ((totalSavings / totalWithoutCache) * 100).toFixed(1) : 0,
        cacheHitRate,
        totalCacheReads,
        totalRequests: logs?.length || 0
      });

      setDailyData(Object.values(dailyStats).sort((a, b) => a.date.localeCompare(b.date)));
    } catch (err) {
      console.error('Failed to load cache data:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="p-6 text-center">Laden...</div>;

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">⚡ Cache Insights</h1>
        <p className="text-gray-600">Prompt Caching Impact Analysis (letzte 30 Tage)</p>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">€{stats?.totalSavings}</div>
              <div className="text-xs text-gray-600">Ersparnis</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats?.savingsPercent}%</div>
              <div className="text-xs text-gray-600">Kosten Reduktion</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold">{stats?.cacheHitRate}%</div>
              <div className="text-xs text-gray-600">Cache Hit Rate</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold">{(stats?.totalCacheReads / 1000).toFixed(0)}K</div>
              <div className="text-xs text-gray-600">Cache Reads</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cost Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-green-600" />
            Mit vs. Ohne Caching (täglich)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
              <Legend />
              <Line type="monotone" dataKey="costWithoutCache" stroke="#ef4444" name="Ohne Cache" />
              <Line type="monotone" dataKey="totalCost" stroke="#10b981" name="Mit Cache" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Daily Cache Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-600" />
            Tägliche Cache-Nutzung
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis yAxisId="left" label={{ value: 'Cache Hits', angle: -90, position: 'insideLeft' }} />
              <YAxis yAxisId="right" orientation="right" label={{ value: 'Anfragen', angle: 90, position: 'insideRight' }} />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="cacheHits" fill="#3b82f6" name="Cache Hits" />
              <Bar yAxisId="right" dataKey="totalRequests" fill="#a0aec0" name="Gesamt Anfragen" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50">
        <CardHeader>
          <CardTitle>Zusammenfassung</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <div className="text-sm text-gray-600 mb-1">Mit Cache</div>
              <div className="text-3xl font-bold text-green-600">€{stats?.totalCost}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">Ohne Cache</div>
              <div className="text-3xl font-bold text-red-600">€{stats?.totalWithoutCache}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Ersparnis</div>
              <div className="text-3xl font-bold text-blue-600">€{stats?.totalSavings}</div>
              <div className="text-xs text-blue-600 mt-1">({stats?.savingsPercent}% Reduktion)</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}