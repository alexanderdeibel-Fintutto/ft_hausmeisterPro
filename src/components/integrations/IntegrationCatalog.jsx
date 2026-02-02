import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Package, CheckCircle } from 'lucide-react';

export default function IntegrationCatalog() {
  const [integrations] = useState([
    { id: 1, name: 'Salesforce', category: 'CRM', status: 'connected', icon: '☁️' },
    { id: 2, name: 'Stripe', category: 'Payment', status: 'connected', icon: '💳' },
    { id: 3, name: 'Slack', category: 'Communication', status: 'available', icon: '💬' },
    { id: 4, name: 'Google Drive', category: 'Storage', status: 'available', icon: '📁' }
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Package className="w-4 h-4" />
          Integration Catalog
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {integrations.map(i => (
          <div key={i.id} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-lg">{i.icon}</span>
                <span className="font-medium">{i.name}</span>
              </div>
              {i.status === 'connected' ? (
                <CheckCircle className="w-4 h-4 text-green-500" />
              ) : (
                <Button size="sm" variant="outline" className="h-6 px-2 text-xs">
                  Connect
                </Button>
              )}
            </div>
            <Badge className="bg-blue-100 text-xs">{i.category}</Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}