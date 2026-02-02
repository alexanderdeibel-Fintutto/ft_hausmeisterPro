import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Zap } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';

export default function PerformanceDashboard() {
  const data = [
    { time: '10:00', latency: 45 },
    { time: '11:00', latency: 52 },
    { time: '12:00', latency: 38 },
    { time: '13:00', latency: 67 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Performance Metrics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="p-2 bg-gray-50 rounded">
            <p className="text-gray-500">Avg Latency</p>
            <p className="text-lg font-bold">52ms</p>
          </div>
          <div className="p-2 bg-gray-50 rounded">
            <p className="text-gray-500">Uptime</p>
            <p className="text-lg font-bold">99.8%</p>
          </div>
          <div className="p-2 bg-gray-50 rounded">
            <p className="text-gray-500">Error Rate</p>
            <p className="text-lg font-bold">0.2%</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={data}>
            <XAxis dataKey="time" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Line type="monotone" dataKey="latency" stroke="#8b5cf6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}