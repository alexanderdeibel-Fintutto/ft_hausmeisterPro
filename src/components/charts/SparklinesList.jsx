import React from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function SparklinesList({ items = [], title = 'Trends' }) {
  return (
    <Card className="card-interactive">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {items.map((item, idx) => {
            const isPositive = item.trend >= 0;
            const values = item.sparkData?.map(d => d.value) || [];
            const lastValue = values[values.length - 1] || 0;
            const firstValue = values[0] || 0;
            const change = lastValue - firstValue;

            return (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-1">
                  <p className="font-medium text-sm">{item.label}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-lg font-bold">{item.value}</span>
                    <span className={`text-xs font-semibold flex items-center gap-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                      {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {Math.abs(item.trend)}%
                    </span>
                  </div>
                </div>

                {/* Sparkline */}
                {item.sparkData && item.sparkData.length > 0 && (
                  <div className="w-24 h-10">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={item.sparkData}>
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke={isPositive ? '#10b981' : '#ef4444'}
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}