import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, Link } from 'lucide-react';
import { toast } from 'sonner';

export default function ServiceNowIntegration() {
  const [connected, setConnected] = useState(true);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            ServiceNow ITSM
          </span>
          {connected && <Badge className="bg-blue-100 text-blue-800">Aktiv</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-xs">
        <div className="p-2 bg-blue-50 rounded">
          <p className="font-medium text-blue-900 mb-1">Auto-Ticket Creation</p>
          <p className="text-blue-800 text-xs">Dokumente → Tickets</p>
          <div className="mt-2 flex gap-1">
            <Badge variant="outline" className="text-xs">High Priority</Badge>
            <Badge variant="outline" className="text-xs">Integration</Badge>
          </div>
        </div>
        <Button className="w-full text-xs" variant="outline">
          Dashboard anschauen
        </Button>
      </CardContent>
    </Card>
  );
}