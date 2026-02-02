import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileCode, ExternalLink } from 'lucide-react';

export default function APIDocumentation() {
  const docs = [
    { title: 'Authentication', version: 'v2', status: 'current' },
    { title: 'REST API Reference', version: 'v2', status: 'current' },
    { title: 'GraphQL API', version: 'v1', status: 'beta' },
    { title: 'Webhooks', version: 'v2', status: 'current' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <FileCode className="w-4 h-4" />
          API Documentation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {docs.map((d, idx) => (
          <div key={idx} className="p-2 bg-gray-50 rounded text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-medium">{d.title}</span>
              <Badge className="bg-blue-100 text-xs">{d.version}</Badge>
            </div>
            <ExternalLink className="w-3 h-3 text-gray-400" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}