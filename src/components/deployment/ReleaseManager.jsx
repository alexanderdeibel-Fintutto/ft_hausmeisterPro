import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package } from 'lucide-react';

export default function ReleaseManager() {
  const releases = [
    { version: 'v2.4.0', date: '2024-01-27', env: 'production', status: 'deployed' },
    { version: 'v2.3.2', date: '2024-01-25', env: 'staging', status: 'testing' },
    { version: 'v2.5.0-beta', date: '2024-01-28', env: 'development', status: 'scheduled' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Package className="w-4 h-4" />
          Release Manager
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {releases.map((r, idx) => (
          <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold">{r.version}</span>
              <Badge className="bg-blue-100">{r.env}</Badge>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>{r.date}</span>
              <Badge className="bg-green-100">{r.status}</Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}