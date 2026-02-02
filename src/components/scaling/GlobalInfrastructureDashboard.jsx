import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Globe, Activity } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function GlobalInfrastructureDashboard() {
  const [config, setConfig] = useState(null);

  React.useEffect(() => {
    base44.functions.invoke('globalScalingConfig', {}).then(res => setConfig(res.data));
  }, []);

  if (!config) return <div className="p-4">Lädt...</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Globe className="w-4 h-4" />
          Global Infrastructure
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="p-2 bg-blue-50 rounded text-xs">
          <p className="font-medium mb-1">CDN</p>
          <p>Provider: {config.cdn.provider}</p>
          <Badge className="mt-1">{config.cdn.cacheHitRatio}% Cache Hit</Badge>
        </div>
        <div className="space-y-1">
          <p className="font-medium text-xs mb-1">Regions</p>
          {config.regions.map(r => (
            <div key={r.name} className="flex items-center justify-between text-xs p-1 bg-gray-50 rounded">
              <span>{r.name}</span>
              <Badge className="bg-green-100">{r.latency}ms</Badge>
            </div>
          ))}
        </div>
        <div className="p-2 bg-purple-50 rounded text-xs">
          <p className="font-medium">Disaster Recovery</p>
          <p className="text-gray-600">RTO: {config.disasterRecovery.rtoMinutes}min | RPO: {config.disasterRecovery.rpoMinutes}min</p>
        </div>
      </CardContent>
    </Card>
  );
}