import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { TrendingUp } from 'lucide-react';

export default function ModelComparison() {
  const [data] = useState([
    { model: 'Claude 3', speed: 450, accuracy: 94, cost: 0.012 },
    { model: 'GPT-4', speed: 380, accuracy: 92, cost: 0.015 },
    { model: 'Local LLaMA', speed: 220, accuracy: 86, cost: 0.002 }
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          Model Performance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={data}>
            <XAxis dataKey="model" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="accuracy" fill="#4f46e5" />
          </BarChart>
        </ResponsiveContainer>
        <div className="space-y-1">
          {data.map(m => (
            <div key={m.model} className="flex items-center justify-between text-xs p-2 bg-gray-50 rounded">
              <span className="font-medium">{m.model}</span>
              <div className="flex gap-2">
                <Badge className="bg-blue-100 text-xs">{m.speed}ms</Badge>
                <Badge className="bg-green-100 text-xs">${m.cost}/1K</Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}