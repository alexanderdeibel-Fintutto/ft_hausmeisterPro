import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function UsageMetricsTracker() {
  const usageData = [
    { day: 'Mo', storage: 45, users: 120, api: 3400 },
    { day: 'Di', storage: 52, users: 135, api: 3900 },
    { day: 'Mi', storage: 48, users: 128, api: 3200 },
    { day: 'Do', storage: 61, users: 150, api: 4200 },
    { day: 'Fr', storage: 75, users: 165, api: 4800 }
  ];

  const metrics = [
    { label: 'Storage (GB)', value: 75, limit: 100, percent: 75 },
    { label: 'API Calls', value: 4800, limit: 10000, percent: 48 },
    { label: 'Active Users', value: 165, limit: 500, percent: 33 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Usage Metrics</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={usageData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Line type="monotone" dataKey="storage" stroke="#3b82f6" dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>

        <div className="space-y-1">
          {metrics.map((m, idx) => (
            <div key={idx} className="text-xs">
              <div className="flex items-center justify-between mb-0.5">
                <span>{m.label}</span>
                <Badge variant="outline">{m.value}/{m.limit}</Badge>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className="bg-blue-600 h-1.5 rounded-full"
                  style={{ width: `${m.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}