import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Heatmap({ title, data, colorMap = {} }) {
  const maxValue = Math.max(...data.map(d => d.value || 0));
  const minValue = Math.min(...data.map(d => d.value || 0));

  const getColor = (value) => {
    if (value === 0) return 'bg-gray-100';
    const intensity = (value - minValue) / (maxValue - minValue || 1);
    
    if (intensity < 0.25) return 'bg-blue-100';
    if (intensity < 0.5) return 'bg-blue-300';
    if (intensity < 0.75) return 'bg-blue-500';
    return 'bg-blue-700';
  };

  return (
    <Card className="card-interactive">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1">
          {data.map((item, idx) => (
            <div
              key={idx}
              className={`aspect-square rounded flex items-center justify-center text-xs font-semibold transition-all hover:scale-110 cursor-pointer group relative ${getColor(item.value)}`}
              title={item.label}
            >
              <span className="text-white drop-shadow">{item.value}</span>
              
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-gray-900 text-white px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                {item.label}: {item.value}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-6">
          <div className="text-xs text-gray-600">Low</div>
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded ${
                i === 0 ? 'bg-blue-100' :
                i === 1 ? 'bg-blue-300' :
                i === 2 ? 'bg-blue-500' :
                'bg-blue-700'
              }`}
            />
          ))}
          <div className="text-xs text-gray-600">High</div>
        </div>
      </CardContent>
    </Card>
  );
}