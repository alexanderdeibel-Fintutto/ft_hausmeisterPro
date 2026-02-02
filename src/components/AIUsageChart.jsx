import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function AIUsageChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChartData();
  }, []);

  async function loadChartData() {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const logs = await base44.entities.AIUsageLog.filter?.({
        created_date: { $gte: startOfMonth.toISOString() }
      }).catch(() => []) || [];

      // Aggregate by day
      const dailyData = {};
      logs.forEach(log => {
        const date = new Date(log.created_date || log.created_at).toLocaleDateString('de-DE');
        if (!dailyData[date]) {
          dailyData[date] = { date, cost: 0, costWithoutCache: 0 };
        }
        dailyData[date].cost += log.cost_eur || 0;
        dailyData[date].costWithoutCache += log.cost_without_cache_eur || 0;
      });

      const chartData = Object.values(dailyData)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .map(d => ({
          ...d,
          cost: Math.round(d.cost * 100) / 100,
          costWithoutCache: Math.round(d.costWithoutCache * 100) / 100,
        }));

      setData(chartData);
    } catch (e) {
      console.error('Error loading chart data:', e);
    } finally {
      setLoading(false);
    }
  }

  if (loading || data.length === 0) {
    return <div className="text-center text-muted-foreground py-6">Keine Daten vorhanden</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">📈 Tägliche AI-Kosten (mit/ohne Cache)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip 
              formatter={(value) => `€${value.toFixed(2)}`}
              labelFormatter={(label) => `Tag: ${label}`}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="costWithoutCache" 
              stroke="#94a3b8" 
              name="Ohne Cache"
              dot={false}
              strokeWidth={2}
            />
            <Line 
              type="monotone" 
              dataKey="cost" 
              stroke="#10b981" 
              name="Mit Cache"
              dot={false}
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}