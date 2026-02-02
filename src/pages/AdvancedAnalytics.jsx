import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, Zap } from 'lucide-react';

export default function AdvancedAnalytics() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    loadReport();
  }, [days]);

  async function loadReport() {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('generateAnalyticsReport', { days });
      setReport(response.data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="p-6 text-center">Laden...</div>;
  if (!report) return <div className="p-6 text-center text-red-600">Fehler beim Laden der Analytics</div>;

  const COLORS = ['#3b82f6', '#ef4444', '#eab308', '#10b981', '#f97316', '#8b5cf6'];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">📈 Advanced Analytics</h1>
          <p className="text-gray-600">{report.period.days} Tage Daten-Analyse</p>
        </div>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="px-4 py-2 border rounded-lg">
          <option value={7}>7 Tage</option>
          <option value={30}>30 Tage</option>
          <option value={90}>90 Tage</option>
        </select>
      </div>

      {/* Top Users */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Top Nutzer (nach Kosten)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {report.userActivity?.slice(0, 10).map((user) => (
              <div key={user.email} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <div>
                  <div className="font-medium text-sm">{user.email}</div>
                  <div className="text-xs text-gray-600">{user.requests} Anfragen • {user.tokens.toLocaleString()} Tokens</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg">€{user.cost.toFixed(2)}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Feature Popularity */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Feature Beliebtheit (Anfragen)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={report.featurePopularity?.slice(0, 8) || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="feature" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Feature Kosten-Verteilung</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={report.featurePopularity?.slice(0, 6) || []} dataKey="cost" nameKey="feature" cx="50%" cy="50%" outerRadius={100} label>
                  {(report.featurePopularity || []).slice(0, 6).map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Daily Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Tägliche Trends (Kosten & Cache-Hits)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={report.dailyTrends?.slice(-30) || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="cost" stroke="#ef4444" name="Kosten (€)" />
              <Line type="monotone" dataKey="cacheHits" stroke="#10b981" name="Cache-Hits" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Performance Insights */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Performance Durchschnitte</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm text-gray-600">Durchschnittliche Dauer</div>
              <div className="text-2xl font-bold">{report.performance.avgDuration}ms</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Fehlerquote</div>
              <div className="text-2xl font-bold text-red-600">{report.performance.failureRate}%</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Operationen</div>
              <div className="text-2xl font-bold">{report.performance.totalOperations.toLocaleString()}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fehler-Statistik</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm text-gray-600">Gesamt-Fehler</div>
              <div className="text-2xl font-bold">{report.errorStats.totalErrors}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Kritische Fehler</div>
              <div className="text-2xl font-bold text-red-700">{report.errorStats.criticalErrors}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Slow Functions */}
      <Card>
        <CardHeader>
          <CardTitle>Top 10 Langsame Funktionen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {report.slowFunctions?.map((fn, idx) => (
              <div key={idx} className="flex justify-between items-center p-2 bg-gray-50 rounded text-sm">
                <span className="font-medium">{fn.function}</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">{fn.duration_ms}ms</span>
                  <span className={`px-2 py-1 rounded text-xs ${fn.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {fn.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}