import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Activity } from 'lucide-react';

export default function ConnectionHealth() {
  const connections = [
    { name: 'Salesforce', health: 98, status: 'healthy', lastSync: '2 min ago' },
    { name: 'Stripe', health: 100, status: 'healthy', lastSync: '5 min ago' },
    { name: 'HubSpot', health: 65, status: 'degraded', lastSync: '1 hour ago' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Activity className="w-4 h-4" />
          Connection Health
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {connections.map((c, idx) => (
          <div key={idx} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium">{c.name}</span>
              <Badge className={c.health > 90 ? 'bg-green-100' : 'bg-yellow-100'}>
                {c.health}%
              </Badge>
            </div>
            <Progress value={c.health} className="h-2" />
            <p className="text-xs text-gray-500">Last sync: {c.lastSync}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}