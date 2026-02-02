import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function ETLPipelineBuilder() {
  const [pipelines] = useState([
    { id: 1, name: 'Salesforce → DB', source: 'salesforce', destination: 'postgresql', status: 'active', lastRun: '2 hours ago' },
    { id: 2, name: 'CSV Upload → Warehouse', source: 'csv', destination: 'snowflake', status: 'scheduled', lastRun: '5 hours ago' },
    { id: 3, name: 'HubSpot → Analytics', source: 'hubspot', destination: 'bigquery', status: 'error', lastRun: '1 hour ago' }
  ]);

  const handleExecute = async (pipeline) => {
    try {
      const response = await base44.functions.invoke('etlPipeline', {
        source: pipeline.source,
        destination: pipeline.destination
      });
      toast.success(`Pipeline ausgeführt: ${response.data.records_inserted} Records`);
    } catch (err) {
      toast.error('ETL Fehler: ' + err.message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">ETL Pipelines</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {pipelines.map(p => (
          <div key={p.id} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <p className="font-medium">{p.name}</p>
              <Badge className={p.status === 'active' ? 'bg-green-100' : p.status === 'error' ? 'bg-red-100' : 'bg-yellow-100'}>
                {p.status}
              </Badge>
            </div>
            <p className="text-gray-600 text-xs mb-2">{p.lastRun}</p>
            <Button onClick={() => handleExecute(p)} size="sm" className="w-full h-7 gap-1">
              <Play className="w-3 h-3" />
              Ausführen
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}