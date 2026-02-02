import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { FileText, Search } from 'lucide-react';

export default function AuditLogger() {
  const [logs] = useState([
    { time: '10:45:23', user: 'john@example.com', action: 'document.delete', resource: 'invoice-2024.pdf', status: 'success' },
    { time: '10:42:11', user: 'jane@example.com', action: 'user.role.update', resource: 'user-123', status: 'success' },
    { time: '10:38:05', user: 'admin@example.com', action: 'api.access', resource: '/api/v1/users', status: 'denied' }
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Audit Logs
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex gap-1">
          <Input placeholder="Filter logs..." className="text-xs h-8" />
          <Search className="w-4 h-4 text-gray-400 mt-2" />
        </div>
        <div className="space-y-1 max-h-60 overflow-y-auto">
          {logs.map((log, idx) => (
            <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-gray-500">{log.time}</span>
                <Badge className={log.status === 'success' ? 'bg-green-100' : 'bg-red-100'}>
                  {log.status}
                </Badge>
              </div>
              <p className="font-medium">{log.action}</p>
              <p className="text-gray-600 text-xs">{log.user} → {log.resource}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}