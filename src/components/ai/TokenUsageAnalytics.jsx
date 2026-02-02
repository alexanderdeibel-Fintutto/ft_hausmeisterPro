import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Activity } from 'lucide-react';

export default function TokenUsageAnalytics() {
  const data = [
    { day: 'Mon', tokens: 45000 },
    { day: 'Tue', tokens: 52000 },
    { day: 'Wed', tokens: 48000 },
    { day: 'Thu', tokens: 61000 },
    { day: 'Fri', tokens: 58000 }
  ];

  const total = data.reduce((sum, d) => sum + d.tokens, 0);
  const cost = (total / 1000000 * 12).toFixed(2);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Activity className="w-4 h-4" />
          Token Usage
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 bg-blue-50 rounded text-center">
            <p className="text-xs text-gray-600">Total Tokens</p>
            <p className="text-lg font-bold text-blue-600">{(total / 1000).toFixed(0)}K</p>
          </div>
          <div className="p-2 bg-green-50 rounded text-center">
            <p className="text-xs text-gray-600">Est. Cost</p>
            <p className="text-lg font-bold text-green-600">${cost}</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={data}>
            <XAxis dataKey="day" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Line type="monotone" dataKey="tokens" stroke="#4f46e5" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}