import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Webhook, Plus } from 'lucide-react';

export default function WebhookManager() {
  const [webhooks] = useState([
    { id: 1, url: 'https://api.example.com/webhook', events: ['document.created', 'user.updated'], status: 'active', lastDelivery: 'success' },
    { id: 2, url: 'https://hooks.slack.com/services/...', events: ['alert.triggered'], status: 'active', lastDelivery: 'failed' }
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Webhook className="w-4 h-4" />
            Webhooks
          </span>
          <Button size="sm" className="h-7 gap-1">
            <Plus className="w-3 h-3" />
            Add
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {webhooks.map(w => (
          <div key={w.id} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium truncate">{w.url}</span>
              <Badge className={w.lastDelivery === 'success' ? 'bg-green-100' : 'bg-red-100'}>
                {w.lastDelivery}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-1">
              {w.events.map(e => (
                <Badge key={e} className="bg-blue-100 text-xs">{e}</Badge>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}