import React from 'react';
import { useRealtimeMonitoring } from '@/components/hooks/useRealtimeMonitoring';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Zap } from 'lucide-react';

export default function RealtimeErrorMonitor() {
  const { data: errors, isLive } = useRealtimeMonitoring('ErrorLog', {
    resolved: false
  });

  const severityColors = {
    critical: 'bg-red-600 text-white',
    high: 'bg-red-500 text-white',
    medium: 'bg-yellow-500 text-white',
    low: 'bg-blue-500 text-white'
  };

  const criticalCount = errors.filter(e => e.severity === 'critical').length;

  return (
    <Card className="border-red-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            Live Fehlermonitor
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
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {errors.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">✅ Keine Fehler</p>
          ) : (
            <>
              {criticalCount > 0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm font-bold text-red-800">
                    🚨 {criticalCount} kritische Fehler!
                  </p>
                </div>
              )}
              {errors.slice(0, 10).map((error) => (
                <div
                  key={error.id}
                  className="p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900">
                        {error.function_name}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {error.error_message}
                      </p>
                    </div>
                    <Badge className={severityColors[error.severity] || 'bg-gray-500'}>
                      {error.severity?.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex gap-2 text-xs text-gray-500">
                    <span>Status: {error.status_code}</span>
                    <span>•</span>
                    <span>{new Date(error.created_date).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
              {errors.length > 10 && (
                <p className="text-xs text-gray-500 text-center py-2">
                  +{errors.length - 10} weitere...
                </p>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}