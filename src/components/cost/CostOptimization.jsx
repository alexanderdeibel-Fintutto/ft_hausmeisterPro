import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb } from 'lucide-react';

export default function CostOptimization() {
  const recommendations = [
    { title: 'Unused Storage Volumes', potential: 450, priority: 'high' },
    { title: 'Idle Compute Instances', potential: 780, priority: 'high' },
    { title: 'Reserved Instance Upgrade', potential: 320, priority: 'medium' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Lightbulb className="w-4 h-4" />
          Optimization Tips
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="p-2 bg-green-50 rounded text-xs">
          <p className="text-green-700 font-semibold">Potential Savings: €1,550/mo</p>
        </div>
        {recommendations.map((r, idx) => (
          <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium">{r.title}</span>
              <Badge className={r.priority === 'high' ? 'bg-red-100' : 'bg-yellow-100'}>
                {r.priority}
              </Badge>
            </div>
            <p className="text-green-600 font-semibold">Save €{r.potential}/mo</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}