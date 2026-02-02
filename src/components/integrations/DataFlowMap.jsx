import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Network } from 'lucide-react';

export default function DataFlowMap() {
  const flows = [
    { from: 'Salesforce', to: 'Analytics DB', records: 12500, status: 'active' },
    { from: 'Stripe', to: 'Data Warehouse', records: 3400, status: 'active' },
    { from: 'API Gateway', to: 'Elasticsearch', records: 45000, status: 'paused' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Network className="w-4 h-4" />
          Data Flow Map
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {flows.map((f, idx) => (
          <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{f.from}</span>
                <span className="text-gray-400">→</span>
                <span className="font-medium">{f.to}</span>
              </div>
              <Badge className={f.status === 'active' ? 'bg-green-100' : 'bg-gray-200'}>
                {f.status}
              </Badge>
            </div>
            <p className="text-gray-600">{f.records.toLocaleString()} records/day</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}