import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertCircle } from 'lucide-react';

export default function UsageBasedBilling() {
  const [metrics] = useState([
    { name: 'Speicher', usage: 2.4, limit: 10, unit: 'GB', price: 0.10, priceUnit: 'GB' },
    { name: 'API Aufrufe', usage: 45000, limit: 100000, unit: 'Anfragen', price: 0.001, priceUnit: '1K' },
    { name: 'Benutzer', usage: 12, limit: 50, unit: 'Plätze', price: 5, priceUnit: 'Monat' },
    { name: 'Integrations', usage: 3, limit: 10, unit: 'Verbindungen', price: 2, priceUnit: 'Stück' }
  ]);

  const getStatus = (usage, limit) => {
    const percent = (usage / limit) * 100;
    if (percent > 90) return 'critical';
    if (percent > 70) return 'warning';
    return 'ok';
  };

  const totalCost = metrics.reduce((sum, m) => sum + (m.usage * m.price), 0);

  return (
    <div className="space-y-4">
      {/* Current Costs */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="pt-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Monatliche Nutzungskosten</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">${totalCost.toFixed(2)}</p>
            </div>
            <Badge className="bg-blue-100 text-blue-800">Usage-based</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Usage Metrics */}
      <div className="space-y-3">
        {metrics.map((metric, idx) => {
          const percent = (metric.usage / metric.limit) * 100;
          const status = getStatus(metric.usage, metric.limit);

          return (
            <Card key={idx}>
              <CardContent className="pt-3">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-sm text-gray-900">{metric.name}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {metric.usage} / {metric.limit} {metric.unit}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge className={
                      status === 'critical' ? 'bg-red-100 text-red-800' :
                      status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }>
                      ${(metric.usage * metric.price).toFixed(2)}
                    </Badge>
                  </div>
                </div>
                <Progress value={Math.min(percent, 100)} className="h-2" />
                <p className="text-xs text-gray-500 mt-1">
                  ${metric.price}/{metric.priceUnit}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Warning */}
      <div className="p-3 bg-yellow-50 border border-yellow-200 rounded flex gap-2 text-xs text-yellow-800">
        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-bold">Speicher fast voll</p>
          <p>3 GB übrig. Upgrade empfohlen.</p>
        </div>
      </div>
    </div>
  );
}