import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Rocket } from 'lucide-react';

export default function DeploymentPipeline() {
  const stages = [
    { name: 'Build', status: 'success', duration: '3m 20s' },
    { name: 'Test', status: 'success', duration: '5m 45s' },
    { name: 'Deploy to Staging', status: 'running', duration: '2m 10s' },
    { name: 'Deploy to Production', status: 'pending', duration: '-' }
  ];

  const statusColors = {
    success: 'bg-green-100 text-green-700',
    running: 'bg-blue-100 text-blue-700',
    pending: 'bg-gray-100 text-gray-700'
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Rocket className="w-4 h-4" />
          Deployment Pipeline
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {stages.map((s, idx) => (
          <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs">
            <span className="font-medium">{s.name}</span>
            <div className="flex items-center gap-2">
              <span className="text-gray-600">{s.duration}</span>
              <Badge className={statusColors[s.status]}>{s.status}</Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}