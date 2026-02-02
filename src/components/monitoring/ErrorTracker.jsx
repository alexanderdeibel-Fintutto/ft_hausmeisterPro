import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle } from 'lucide-react';

export default function ErrorTracker() {
  const errors = [
    { id: 1, type: '500', message: 'Database connection timeout', count: 12, time: '5 min ago' },
    { id: 2, type: '404', message: 'Resource not found', count: 45, time: '15 min ago' },
    { id: 3, type: '401', message: 'Unauthorized access', count: 8, time: '30 min ago' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          Error Tracking
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {errors.map(e => (
          <div key={e.id} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <Badge className="bg-red-100">{e.type}</Badge>
              <span className="text-gray-500">{e.time}</span>
            </div>
            <p className="font-medium">{e.message}</p>
            <p className="text-gray-600">{e.count} occurrences</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}