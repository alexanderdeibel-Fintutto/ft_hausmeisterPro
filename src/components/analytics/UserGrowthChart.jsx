import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

export default function UserGrowthChart() {
  const data = [
    { week: 'W1', users: 120 },
    { week: 'W2', users: 145 },
    { week: 'W3', users: 167 },
    { week: 'W4', users: 189 },
    { week: 'W5', users: 215 },
    { week: 'W6', users: 242 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Users className="w-4 h-4" />
          User Growth
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold">242</p>
            <p className="text-xs text-gray-500">Total Users</p>
          </div>
          <div className="flex items-center gap-1 text-green-600">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-semibold">+102%</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={150}>
          <AreaChart data={data}>
            <XAxis dataKey="week" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Area type="monotone" dataKey="users" stroke="#3b82f6" fill="#93c5fd" />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}