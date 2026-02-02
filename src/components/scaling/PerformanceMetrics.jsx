import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Zap, TrendingUp, Globe } from 'lucide-react';

export default function PerformanceMetrics() {
  const metrics = [
    { label: 'Global Latency', value: '24ms', status: 'excellent', icon: Zap },
    { label: 'Uptime', value: '99.99%', status: 'excellent', icon: TrendingUp },
    { label: 'Requests/sec', value: '12.5K', status: 'good', icon: Globe }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Performance Metrics</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {metrics.map(m => (
          <div key={m.label} className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <div className="flex items-center gap-2">
              <m.icon className="w-4 h-4 text-gray-600" />
              <span className="text-xs text-gray-700">{m.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-gray-900">{m.value}</span>
              <Badge className={m.status === 'excellent' ? 'bg-green-100' : 'bg-blue-100'}>
                {m.status}
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}