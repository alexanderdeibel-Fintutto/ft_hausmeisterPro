import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GitBranch } from 'lucide-react';

export default function BuildStatus() {
  const builds = [
    { id: '#234', branch: 'main', status: 'success', time: '5 min ago', duration: '3m 20s' },
    { id: '#233', branch: 'develop', status: 'running', time: '12 min ago', duration: '2m 15s' },
    { id: '#232', branch: 'feature/auth', status: 'failed', time: '1 hour ago', duration: '1m 45s' }
  ];

  const statusColors = {
    success: 'bg-green-500 text-white',
    running: 'bg-blue-500 text-white',
    failed: 'bg-red-500 text-white'
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <GitBranch className="w-4 h-4" />
          Build Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {builds.map(b => (
          <div key={b.id} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <Badge className="bg-gray-200">{b.id}</Badge>
                <span className="font-medium">{b.branch}</span>
              </div>
              <Badge className={statusColors[b.status]}>{b.status}</Badge>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>{b.duration}</span>
              <span>{b.time}</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}