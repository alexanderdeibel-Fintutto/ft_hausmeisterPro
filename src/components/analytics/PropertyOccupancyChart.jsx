import React from 'react';
import { Card } from '@/components/ui/card';
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';

export default function PropertyOccupancyChart({ units, leases }) {
  const today = new Date();
  
  const occupied = leases.filter(l => {
    const start = new Date(l.start_date);
    const end = new Date(l.end_date);
    return start <= today && today <= end;
  }).length;

  const vacant = units.length - occupied;

  const data = [
    { name: 'Vermietet', value: occupied, fill: '#10b981' },
    { name: 'Leerstand', value: vacant, fill: '#ef4444' },
  ];

  return (
    <Card className="p-6 bg-white shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Auslastung</h3>
      {units.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={(entry) => `${entry.name}: ${entry.value}`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => [`${value} Objekte`, 'Anzahl']} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-80 flex items-center justify-center text-slate-400">
          Keine Daten verfügbar
        </div>
      )}
    </Card>
  );
}