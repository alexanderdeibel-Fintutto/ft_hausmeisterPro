import React, { useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronRight } from 'lucide-react';

export default function InteractiveChart({ 
  title, 
  data, 
  type = 'line',
  dataKey = 'value',
  colors = ['#3b82f6', '#ef4444', '#10b981'],
  onDrillDown = null,
  drillDownField = null
}) {
  const [activeLevel, setActiveLevel] = useState(0);
  const [drillData, setDrillData] = useState(data);

  const handleDrillDown = (entry) => {
    if (onDrillDown && drillDownField) {
      const result = onDrillDown(entry[drillDownField]);
      if (result) {
        setDrillData(result);
        setActiveLevel(activeLevel + 1);
      }
    }
  };

  const renderChart = () => {
    const commonProps = {
      data: drillData,
      margin: { top: 5, right: 30, left: 0, bottom: 5 }
    };

    switch (type) {
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip 
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
              cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
            />
            <Legend />
            <Bar dataKey={dataKey} fill={colors[0]} onClick={(e) => handleDrillDown(e.payload)} />
          </BarChart>
        );

      case 'pie':
        return (
          <PieChart {...commonProps}>
            <Pie
              data={drillData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => `${name}: ${value}`}
              outerRadius={80}
              dataKey={dataKey}
            >
              {drillData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        );

      default: // line
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip 
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
              cursor={{ stroke: colors[0], strokeWidth: 2 }}
            />
            <Legend />
            <Line type="monotone" dataKey={dataKey} stroke={colors[0]} strokeWidth={2} dot={{ fill: colors[0] }} />
          </LineChart>
        );
    }
  };

  return (
    <Card className="card-interactive">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          {activeLevel > 0 && (
            <button
              onClick={() => {
                setActiveLevel(0);
                setDrillData(data);
              }}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              Zurück <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          {renderChart()}
        </ResponsiveContainer>
        {onDrillDown && (
          <p className="text-xs text-gray-500 mt-2 text-center">
            💡 Klicke auf Daten zum Drilldown
          </p>
        )}
      </CardContent>
    </Card>
  );
}