import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Eye, Download, Share2, Filter } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAccessLog({ document }) {
  const [logs, setLogs] = useState([
    { id: 1, user: 'max@example.com', action: 'view', timestamp: '2026-01-26 14:30', ip: '192.168.1.100' },
    { id: 2, user: 'anna@example.com', action: 'download', timestamp: '2026-01-26 14:25', ip: '192.168.1.101' },
    { id: 3, user: 'tom@example.com', action: 'share', timestamp: '2026-01-26 14:20', ip: '192.168.1.102' },
    { id: 4, user: 'max@example.com', action: 'view', timestamp: '2026-01-26 14:15', ip: '192.168.1.100' }
  ]);
  const [filter, setFilter] = useState('');

  const getActionIcon = (action) => {
    if (action === 'view') return <Eye className="w-3 h-3" />;
    if (action === 'download') return <Download className="w-3 h-3" />;
    if (action === 'share') return <Share2 className="w-3 h-3" />;
    return <Eye className="w-3 h-3" />;
  };

  const getActionColor = (action) => {
    if (action === 'view') return 'bg-blue-100 text-blue-800';
    if (action === 'download') return 'bg-green-100 text-green-800';
    if (action === 'share') return 'bg-purple-100 text-purple-800';
    return 'bg-gray-100 text-gray-800';
  };

  const filteredLogs = logs.filter(log =>
    log.user.toLowerCase().includes(filter.toLowerCase()) ||
    log.action.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Eye className="w-4 h-4" />
          Access-Log ({logs.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Filter */}
        <div className="relative">
          <Filter className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Filtern..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="pl-8 text-xs h-8"
          />
        </div>

        {/* Logs */}
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {filteredLogs.map(log => (
            <div key={log.id} className="p-2 bg-gray-50 rounded text-xs">
              <div className="flex items-start justify-between mb-1">
                <p className="font-medium text-gray-900">{log.user}</p>
                <Badge className={`text-xs gap-1 ${getActionColor(log.action)}`}>
                  {getActionIcon(log.action)}
                  {log.action}
                </Badge>
              </div>
              <p className="text-gray-600">{log.timestamp}</p>
              <p className="text-gray-500">{log.ip}</p>
            </div>
          ))}
        </div>

        {filteredLogs.length === 0 && (
          <p className="text-center text-gray-500 text-xs py-3">Keine Einträge gefunden</p>
        )}
      </CardContent>
    </Card>
  );
}