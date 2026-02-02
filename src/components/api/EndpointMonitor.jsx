import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';

export default function EndpointMonitor() {
  const endpoints = [
    { path: '/api/v1/documents', status: 200, latency: 45, calls: 1250 },
    { path: '/api/v1/users', status: 200, latency: 32, calls: 890 },
    { path: '/api/v1/analytics', status: 500, latency: 1200, calls: 45 }
  ];

  const data = [
    { endpoint: 'docs', calls: 1250 },
    { endpoint: 'users', calls: 890 },
    { endpoint: 'analytics', calls: 45 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Activity className="w-4 h-4" />
          API Endpoints
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <ResponsiveContainer width="100%" height={100}>
          <BarChart data={data}>
            <XAxis dataKey="endpoint" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Bar dataKey="calls" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
        <div className="space-y-1">
          {endpoints.map((e, idx) => (
            <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono">{e.path}</span>
                <Badge className={e.status === 200 ? 'bg-green-100' : 'bg-red-100'}>
                  {e.status}
                </Badge>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{e.latency}ms</span>
                <span>{e.calls} calls</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}