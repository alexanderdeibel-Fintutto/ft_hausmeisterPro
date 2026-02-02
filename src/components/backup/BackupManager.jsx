import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Database, Download, RefreshCw } from 'lucide-react';

export default function BackupManager() {
  const backups = [
    { id: 1, timestamp: '2026-01-27 10:00', size: '2.4 GB', status: 'completed', type: 'full' },
    { id: 2, timestamp: '2026-01-27 06:00', size: '850 MB', status: 'completed', type: 'incremental' },
    { id: 3, timestamp: '2026-01-26 22:00', size: '2.1 GB', status: 'completed', type: 'full' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Backups
          </span>
          <Button size="sm" className="h-7 gap-1">
            <RefreshCw className="w-3 h-3" />
            New
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {backups.map(b => (
          <div key={b.id} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium">{b.timestamp}</span>
              <Badge className={b.type === 'full' ? 'bg-purple-100' : 'bg-blue-100'}>
                {b.type}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">{b.size}</span>
              <Button variant="ghost" size="sm" className="h-6 px-2 gap-1">
                <Download className="w-3 h-3" />
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}