import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';

export default function AlertDashboard() {
  const alerts = [
    { id: 1, level: 'warning', message: 'High memory usage: 87%', time: '2 min ago' },
    { id: 2, level: 'info', message: 'Backup completed successfully', time: '1 hour ago' }
  ];

  const data = [
    { time: '10:00', alerts: 2 },
    { time: '11:00', alerts: 5 },
    { time: '12:00', alerts: 3 },
    { time: '13:00', alerts: 8 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Bell className="w-4 h-4" />
          System Alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <ResponsiveContainer width="100%" height={100}>
          <LineChart data={data}>
            <XAxis dataKey="time" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Line type="monotone" dataKey="alerts" stroke="#f59e0b" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
        <div className="space-y-1">
          {alerts.map(a => (
            <div key={a.id} className="p-2 bg-gray-50 rounded text-xs">
              <div className="flex items-center justify-between mb-1">
                <Badge className={a.level === 'warning' ? 'bg-yellow-100' : 'bg-blue-100'}>
                  {a.level}
                </Badge>
                <span className="text-gray-500">{a.time}</span>
              </div>
              <p>{a.message}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}