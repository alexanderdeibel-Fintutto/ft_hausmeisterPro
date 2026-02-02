import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, TrendingUp, Users, ShoppingCart } from 'lucide-react';

export default function RevenueAnalytics() {
  const [revenueData] = useState([
    { date: 'Mo', sales: 2400, subscriptions: 1240, marketplace: 960 },
    { date: 'Di', sales: 1398, subscriptions: 1221, marketplace: 1290 },
    { date: 'Mi', sales: 9800, subscriptions: 2290, marketplace: 1000 },
    { date: 'Do', sales: 3908, subscriptions: 2000, marketplace: 2181 },
    { date: 'Fr', sales: 4800, subscriptions: 2181, marketplace: 1500 },
    { date: 'Sa', sales: 3800, subscriptions: 1500, marketplace: 1100 },
    { date: 'So', sales: 4300, subscriptions: 2100, marketplace: 1200 }
  ]);

  const metrics = [
    { icon: DollarSign, label: 'Gesamtumsatz', value: '$34,200', trend: '+18%' },
    { icon: TrendingUp, label: 'Marketplace Revenue', value: '$8,450', trend: '+24%' },
    { icon: Users, label: 'Aktive Käufer', value: '2,430', trend: '+12%' },
    { icon: ShoppingCart, label: 'Transaktionen', value: '1,245', trend: '+15%' }
  ];

  return (
    <div className="space-y-4">
      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {metrics.map((metric, idx) => (
          <Card key={idx}>
            <CardContent className="pt-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-gray-600">{metric.label}</p>
                  <p className="text-lg font-bold text-gray-900 mt-1">{metric.value}</p>
                </div>
                <metric.icon className="w-4 h-4 text-green-600" />
              </div>
              <Badge className="mt-2 bg-green-100 text-green-800 text-xs">{metric.trend}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Umsatz nach Quelle (7 Tage)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="sales" fill="#10b981" />
              <Bar dataKey="subscriptions" fill="#3b82f6" />
              <Bar dataKey="marketplace" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Kumulativer Umsatz</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={2} />
              <Line type="monotone" dataKey="subscriptions" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}