import React from 'react';
import { Card } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function MaintenanceCostChart({ costs }) {
  const monthlyData = {};

  costs.forEach(cost => {
    const date = new Date(cost.date_incurred || cost.created_date);
    const monthKey = date.toLocaleString('de-DE', { year: 'numeric', month: '2-digit' });

    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = {
        month: monthKey,
        material: 0,
        labor: 0,
        external_service: 0,
        equipment: 0,
        other: 0,
      };
    }

    const costType = cost.cost_type || 'other';
    monthlyData[monthKey][costType] = (monthlyData[monthKey][costType] || 0) + (cost.total_cost || 0);
  });

  const chartData = Object.values(monthlyData)
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12);

  const colors = {
    material: '#3b82f6',
    labor: '#10b981',
    external_service: '#f59e0b',
    equipment: '#8b5cf6',
    other: '#6b7280',
  };

  const labels = {
    material: 'Material',
    labor: 'Arbeit',
    external_service: 'Fremdleistung',
    equipment: 'Ausrüstung',
    other: 'Sonstige',
  };

  return (
    <Card className="p-6 bg-white shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Instandhaltungskosten</h3>
      {chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip
              formatter={(value) => `€${value.toLocaleString('de-DE')}`}
              labelFormatter={(label) => `Monat: ${label}`}
            />
            <Legend />
            {Object.entries(labels).map(([key, label]) => (
              <Bar key={key} dataKey={key} stackId="a" fill={colors[key]} name={label} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-96 flex items-center justify-center text-slate-400">
          Keine Kostendaten verfügbar
        </div>
      )}
    </Card>
  );
}