import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';

export default function TrafficAnalyzer() {
  const data = [
    { hour: '10h', requests: 8500 },
    { hour: '11h', requests: 12300 },
    { hour: '12h', requests: 15600 },
    { hour: '13h', requests: 11200 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          Traffic Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2 bg-gray-50 rounded">
            <p className="text-gray-500">Requests/hour</p>
            <p className="text-lg font-bold">11,900</p>
          </div>
          <div className="p-2 bg-gray-50 rounded">
            <p className="text-gray-500">Peak Traffic</p>
            <p className="text-lg font-bold">15.6k</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={data}>
            <XAxis dataKey="hour" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Bar dataKey="requests" fill="#06b6d4" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}