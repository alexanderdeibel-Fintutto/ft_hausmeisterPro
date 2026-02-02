import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Key, Plus, Copy } from 'lucide-react';

export default function APIKeyManager() {
  const [keys] = useState([
    { id: 1, name: 'Production API', key: 'pk_live_****7890', created: '2026-01-15', lastUsed: '2 hours ago', status: 'active' },
    { id: 2, name: 'Development', key: 'pk_test_****4567', created: '2026-01-10', lastUsed: '1 day ago', status: 'active' }
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Key className="w-4 h-4" />
            API Keys
          </span>
          <Button size="sm" className="h-7 gap-1">
            <Plus className="w-3 h-3" />
            New Key
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {keys.map(k => (
          <div key={k.id} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium">{k.name}</span>
              <Badge className="bg-green-100">{k.status}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-gray-600">{k.key}</span>
              <Button variant="ghost" size="sm" className="h-6 px-2">
                <Copy className="w-3 h-3" />
              </Button>
            </div>
            <p className="text-gray-500 mt-1">Last used: {k.lastUsed}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}