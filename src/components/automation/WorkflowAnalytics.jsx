import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function WorkflowAnalytics() {
  const executionData = [
    { day: 'Mo', executions: 45, success: 43, failed: 2 },
    { day: 'Di', executions: 52, success: 50, failed: 2 },
    { day: 'Mi', executions: 38, success: 37, failed: 1 },
    { day: 'Do', executions: 61, success: 59, failed: 2 },
    { day: 'Fr', executions: 55, success: 54, failed: 1 }
  ];

  const stats = [
    { label: 'Total Executions', value: '251', trend: '+12%', icon: '▶️' },
    { label: 'Success Rate', value: '98.4%', trend: '+0.2%', icon: '✅' },
    { label: 'Avg Duration', value: '2.3s', trend: '-0.5s', icon: '⏱️' },
    { label: 'Active Workflows', value: '24', trend: '+3', icon: '🔄' }
  ];

  return (
    <div className="space-y-3">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {stats.map((stat, idx) => (
          <Card key={idx}>
            <CardContent className="p-2">
              <div className="text-xs text-gray-600 flex items-center gap-1">
                <span>{stat.icon}</span>
                {stat.label}
              </div>
              <p className="text-lg font-bold text-gray-900 mt-1">{stat.value}</p>
              <Badge variant="outline" className="text-xs mt-1 bg-green-50 text-green-800">
                {stat.trend}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Execution Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Weekly Executions</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={executionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="success" stackId="a" fill="#10b981" />
              <Bar dataKey="failed" stackId="a" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}