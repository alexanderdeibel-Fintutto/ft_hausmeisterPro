import React, { useMemo } from 'react';
import { useRealtimeMonitoring } from '@/components/hooks/useRealtimeMonitoring';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, DollarSign } from 'lucide-react';

export default function RealtimeAICostMonitor() {
  const { data: logs, isLive } = useRealtimeMonitoring('AIUsageLog');

  const stats = useMemo(() => {
    if (logs.length === 0) return null;

    const totalCost = logs.reduce((sum, l) => sum + (l.cost_eur || 0), 0);
    const totalTokens = logs.reduce((sum, l) => sum + (l.input_tokens || 0) + (l.output_tokens || 0), 0);
    const cacheHits = logs.filter(l => (l.cache_read_tokens || 0) > 0).length;
    const totalSavings = logs.reduce((sum, l) => sum + (l.cost_without_cache_eur - l.cost_eur || 0), 0);

    return {
      totalCost: totalCost.toFixed(4),
      totalTokens,
      cacheHits,
      totalSavings: totalSavings.toFixed(4),
      totalRequests: logs.length
    };
  }, [logs]);

  return (
    <Card className="border-purple-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-purple-600" />
            Live AI Kosten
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
              <div className="p-3 bg-purple-50 rounded-lg">
                <p className="text-xs text-gray-600">Gesamtkosten</p>
                <p className="text-xl font-bold text-purple-700">€{stats.totalCost}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-xs text-gray-600">Einsparungen</p>
                <p className="text-xl font-bold text-green-700">€{stats.totalSavings}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-gray-600">Tokens</p>
                <p className="text-lg font-bold text-blue-700">{stats.totalTokens.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg">
                <p className="text-xs text-gray-600">Cache Hits</p>
                <p className="text-lg font-bold text-orange-700">{stats.cacheHits}</p>
              </div>
            </div>

            <div className="p-2 bg-gray-100 rounded text-xs text-gray-700 text-center">
              {stats.totalRequests} Anfragen
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">Keine Daten</p>
        )}
      </CardContent>
    </Card>
  );
}