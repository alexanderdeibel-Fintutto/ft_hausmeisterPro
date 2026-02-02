import React, { useMemo } from 'react';
import { useRealtimeMonitoring } from '@/components/hooks/useRealtimeMonitoring';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, TrendingDown } from 'lucide-react';

export default function RealtimePerformanceMonitor() {
  const { data: logs, isLive } = useRealtimeMonitoring('PerformanceLog', {
    status: 'success'
  });

  const stats = useMemo(() => {
    if (logs.length === 0) return null;

    const avgDuration = logs.reduce((sum, l) => sum + (l.duration_ms || 0), 0) / logs.length;
    const slowest = [...logs].sort((a, b) => (b.duration_ms || 0) - (a.duration_ms || 0))[0];
    const avgCost = logs.reduce((sum, l) => sum + (l.cost_eur || 0), 0) / logs.length;

    return {
      avgDuration: avgDuration.toFixed(0),
      slowest,
      avgCost: avgCost.toFixed(4),
      totalOps: logs.length
    };
  }, [logs]);

  return (
    <Card className="border-blue-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-blue-600" />
            Live Performance
          </CardTitle>
          {isLive && (
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-green-600 animate-pulse" />
              <span className="text-xs text-green-600 font-semibold">LIVE</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {stats ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-gray-600">Avg. Dauer</p>
                <p className="text-xl font-bold text-blue-700">{stats.avgDuration}ms</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-xs text-gray-600">Avg. Kosten</p>
                <p className="text-xl font-bold text-green-700">€{stats.avgCost}</p>
              </div>
            </div>

            {stats.slowest && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs font-semibold text-yellow-800 mb-1">
                  Langsamste Operation
                </p>
                <p className="text-sm text-yellow-900">
                  {stats.slowest.function_name}
                </p>
                <p className="text-xs text-yellow-700 mt-1">
                  {stats.slowest.duration_ms}ms
                </p>
              </div>
            )}

            <div className="p-2 bg-gray-100 rounded text-xs text-gray-700 text-center">
              {stats.totalOps} Operationen monitored
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">Keine Daten</p>
        )}
      </CardContent>
    </Card>
  );
}