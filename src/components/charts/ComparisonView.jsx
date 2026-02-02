import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Toggle } from '@/components/ui/toggle';

export default function ComparisonView({ title, data, compareKey = 'name', period1 = '2024', period2 = '2025' }) {
  const [showComparison, setShowComparison] = useState(true);

  const displayData = showComparison ? data : data.map(d => ({ [compareKey]: d[compareKey], [period2]: d[period2] }));

  return (
    <Card className="card-interactive">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          <Toggle
            pressed={showComparison}
            onPressedChange={setShowComparison}
            className="text-xs"
          >
            {showComparison ? `${period1} vs ${period2}` : period2}
          </Toggle>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={displayData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={compareKey} />
            <YAxis />
            <Tooltip 
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
              formatter={(value) => value.toLocaleString('de-DE', { minimumFractionDigits: 0 })}
            />
            <Legend />
            {showComparison && (
              <>
                <Bar dataKey={period1} fill="#3b82f6" />
                <Bar dataKey={period2} fill="#10b981" />
              </>
            )}
            {!showComparison && (
              <Bar dataKey={period2} fill="#3b82f6" />
            )}
          </BarChart>
        </ResponsiveContainer>

        {/* Difference Highlights */}
        {showComparison && (
          <div className="mt-4 space-y-2">
            {data.slice(0, 3).map((item, idx) => {
              const diff = ((item[period2] - item[period1]) / item[period1] * 100).toFixed(1);
              const isPositive = diff >= 0;
              return (
                <div key={idx} className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded">
                  <span className="font-medium">{item[compareKey]}</span>
                  <span className={`font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    {isPositive ? '+' : ''}{diff}%
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}