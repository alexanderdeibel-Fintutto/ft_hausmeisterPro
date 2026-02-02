import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Server } from 'lucide-react';

export default function ResourceMonitor() {
  const resources = [
    { name: 'CPU', usage: 67, color: 'bg-blue-500' },
    { name: 'Memory', usage: 82, color: 'bg-purple-500' },
    { name: 'Disk', usage: 45, color: 'bg-green-500' },
    { name: 'Network', usage: 23, color: 'bg-orange-500' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Server className="w-4 h-4" />
          System Resources
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {resources.map(r => (
          <div key={r.name} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span>{r.name}</span>
              <span className="font-semibold">{r.usage}%</span>
            </div>
            <Progress value={r.usage} className="h-2" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}