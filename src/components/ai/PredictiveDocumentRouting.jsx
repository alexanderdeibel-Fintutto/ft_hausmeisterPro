import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function PredictiveDocumentRouting() {
  const predictions = [
    { route: 'Legal', probability: 87, icon: '⚖️' },
    { route: 'Finance', probability: 72, icon: '💰' },
    { route: 'HR', probability: 61, icon: '👥' },
    { route: 'Operations', probability: 45, icon: '⚙️' }
  ];

  const chartData = predictions.map(p => ({ name: p.route, probability: p.probability }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Predictive Routing</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="probability" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
        <div className="text-xs space-y-1">
          {predictions.map((p, idx) => (
            <div key={idx} className="flex items-center justify-between">
              <span>{p.icon} {p.route}</span>
              <Badge className="bg-blue-100 text-blue-800">{p.probability}%</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}