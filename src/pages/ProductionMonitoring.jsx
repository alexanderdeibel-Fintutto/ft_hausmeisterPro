import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Zap, CheckCircle2, Clock } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import RealtimeErrorMonitor from '@/components/monitoring/RealtimeErrorMonitor';
import RealtimePerformanceMonitor from '@/components/monitoring/RealtimePerformanceMonitor';
import RealtimeAICostMonitor from '@/components/monitoring/RealtimeAICostMonitor';

export default function ProductionMonitoring() {
  const [errors, setErrors] = useState([]);
  const [performance, setPerformance] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Update every 30s
    return () => clearInterval(interval);
  }, []);

  async function loadData() {
    try {
      const now = new Date();
      const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const [errorLogs, perfLogs] = await Promise.all([
        base44.entities.ErrorLog.filter({
          created_date: { $gte: last24h.toISOString() }
        }),
        base44.entities.PerformanceLog.filter({
          created_date: { $gte: last24h.toISOString() }
        })
      ]);

      setErrors(errorLogs || []);
      setPerformance(perfLogs || []);

      // Calculate stats
      const criticalErrors = errorLogs?.filter(e => e.severity === 'critical') || [];
      const avgDuration = perfLogs?.length > 0 
        ? perfLogs.reduce((sum, p) => sum + p.duration_ms, 0) / perfLogs.length 
        : 0;
      const failedOps = perfLogs?.filter(p => p.status === 'failed') || [];
      const totalCost = perfLogs?.reduce((sum, p) => sum + (p.cost_eur || 0), 0) || 0;

      setStats({
        totalErrors: errorLogs?.length || 0,
        criticalErrors: criticalErrors.length,
        avgDuration: Math.round(avgDuration),
        failureRate: perfLogs?.length > 0 ? ((failedOps.length / perfLogs.length) * 100).toFixed(1) : 0,
        totalCost: totalCost.toFixed(2),
        errorsBySeverity: {
          critical: criticalErrors.length,
          high: errorLogs?.filter(e => e.severity === 'high').length || 0,
          medium: errorLogs?.filter(e => e.severity === 'medium').length || 0,
          low: errorLogs?.filter(e => e.severity === 'low').length || 0,
        }
      });
    } catch (err) {
      console.error('Failed to load monitoring data:', err);
    } finally {
      setLoading(false);
    }
  }

  const severityColors = {
    critical: '#ef4444',
    high: '#f97316',
    medium: '#eab308',
    low: '#3b82f6'
  };

  const getSeverityIcon = (severity) => {
    switch(severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'high': return <Zap className="w-4 h-4 text-orange-600" />;
      case 'medium': return <Clock className="w-4 h-4 text-yellow-600" />;
      default: return <CheckCircle2 className="w-4 h-4 text-blue-600" />;
    }
  };

  if (loading) return <div className="p-6 text-center">Laden...</div>;

  const severityData = stats ? [
    { name: 'Critical', value: stats.errorsBySeverity.critical, color: severityColors.critical },
    { name: 'High', value: stats.errorsBySeverity.high, color: severityColors.high },
    { name: 'Medium', value: stats.errorsBySeverity.medium, color: severityColors.medium },
    { name: 'Low', value: stats.errorsBySeverity.low, color: severityColors.low },
  ] : [];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">📊 Production Monitoring</h1>
        <p className="text-gray-600">Errors & Performance der letzten 24 Stunden</p>
      </div>

      {/* Real-time Monitors */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <RealtimeErrorMonitor />
        <RealtimePerformanceMonitor />
        <RealtimeAICostMonitor />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{stats?.totalErrors}</div>
              <div className="text-xs text-gray-600">Errors</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-700">{stats?.criticalErrors}</div>
              <div className="text-xs text-gray-600">Critical</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold">{stats?.avgDuration}ms</div>
              <div className="text-xs text-gray-600">Avg Duration</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{stats?.failureRate}%</div>
              <div className="text-xs text-gray-600">Failure Rate</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold">€{stats?.totalCost}</div>
              <div className="text-xs text-gray-600">Total Cost</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Error Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Fehler nach Schweregrad</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={severityData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={80} dataKey="value">
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Performance Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Operationen nach Typ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {['ai_request', 'database_query', 'api_call', 'file_upload'].map(type => {
                const count = performance.filter(p => p.operation_type === type).length;
                const avgDur = performance.filter(p => p.operation_type === type).length > 0
                  ? Math.round(performance.filter(p => p.operation_type === type).reduce((sum, p) => sum + p.duration_ms, 0) / performance.filter(p => p.operation_type === type).length)
                  : 0;
                return (
                  <div key={type} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                    <span>{type}</span>
                    <span className="text-gray-600">{count} ops • {avgDur}ms</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Errors */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Letzte Fehler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {errors.slice(0, 10).map((error) => (
              <div key={error.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                {getSeverityIcon(error.severity)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{error.function_name}</span>
                    <Badge variant="outline" className="text-xs">
                      {error.error_type}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600 truncate">{error.error_message}</p>
                  <div className="text-xs text-gray-500 mt-1">
                    {error.user_email} • {new Date(error.created_date).toLocaleTimeString('de-DE')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}