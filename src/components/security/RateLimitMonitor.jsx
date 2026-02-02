import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Gauge } from 'lucide-react';

export default function RateLimitMonitor() {
  const limits = [
    { endpoint: '/api/v1/documents', used: 850, limit: 1000, period: 'hour' },
    { endpoint: '/api/v1/users', used: 45, limit: 100, period: 'hour' },
    { endpoint: '/api/v1/analytics', used: 320, limit: 500, period: 'hour' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Gauge className="w-4 h-4" />
          Rate Limits
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {limits.map((l, idx) => (
          <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono">{l.endpoint}</span>
              <Badge className={l.used / l.limit > 0.8 ? 'bg-yellow-100' : 'bg-green-100'}>
                {l.used}/{l.limit}
              </Badge>
            </div>
            <Progress value={(l.used / l.limit) * 100} className="h-1" />
            <p className="text-gray-500 text-xs mt-1">per {l.period}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}