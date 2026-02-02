import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, Link, Settings } from 'lucide-react';
import { toast } from 'sonner';

export default function HubSpotIntegration() {
  const [connected, setConnected] = useState(true);
  const [mappings, setMappings] = useState([
    { id: 1, source: 'Document Type', target: 'Deal Stage', active: true },
    { id: 2, source: 'Upload Date', target: 'Close Date', active: true },
    { id: 3, source: 'Document Status', target: 'Status', active: false }
  ]);

  const handleConnect = () => {
    setConnected(true);
    toast.success('HubSpot verbunden');
  };

  const handleToggleMapping = (id) => {
    setMappings(mappings.map(m =>
      m.id === id ? { ...m, active: !m.active } : m
    ));
    toast.success('Mapping aktualisiert');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            HubSpot CRM
          </span>
          {connected && <Badge className="bg-green-100 text-green-800">Aktiv</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {!connected ? (
          <Button onClick={handleConnect} className="w-full gap-2">
            <Link className="w-4 h-4" />
            Mit HubSpot verbinden
          </Button>
        ) : (
          <div className="space-y-2 text-xs max-h-40 overflow-y-auto">
            {mappings.map(m => (
              <div key={m.id} className="p-1.5 bg-gray-50 rounded flex items-center justify-between">
                <span>{m.source} → {m.target}</span>
                <input
                  type="checkbox"
                  checked={m.active}
                  onChange={() => handleToggleMapping(m.id)}
                  className="cursor-pointer"
                />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}