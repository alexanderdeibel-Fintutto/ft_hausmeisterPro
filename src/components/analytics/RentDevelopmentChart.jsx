import React from 'react';
import { Card } from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function RentDevelopmentChart({ leases }) {
  const monthlyData = {};

  leases.forEach(lease => {
    const date = new Date(lease.start_date);
    const monthKey = date.toLocaleString('de-DE', { year: 'numeric', month: '2-digit' });

    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = { month: monthKey, rents: [], count: 0 };
    }

    monthlyData[monthKey].rents.push(lease.monthly_rent || 0);
    monthlyData[monthKey].count += 1;
  });

  const chartData = Object.values(monthlyData)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map(item => ({
      month: item.month,
      avgRent: Math.round(
        item.rents.reduce((a, b) => a + b, 0) / item.count
      ),
    }))
    .slice(-12);

  return (
    <Card className="p-6 bg-white shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Mietentwicklung</h3>
      {chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip
              formatter={(value) => `€${value.toLocaleString('de-DE')}`}
              labelFormatter={(label) => `Monat: ${label}`}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="avgRent"
              stroke="#3b82f6"
              name="Durchschn. Miete"
              strokeWidth={2}
              dot={{ fill: '#3b82f6', r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-80 flex items-center justify-center text-slate-400">
          Keine Daten verfügbar
        </div>
      )}
    </Card>
  );
}