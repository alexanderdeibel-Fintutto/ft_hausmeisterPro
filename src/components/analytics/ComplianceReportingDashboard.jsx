import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

export default function ComplianceReportingDashboard() {
  const complianceItems = [
    { id: 1, check: 'GDPR Compliance', status: 'passed', score: 98 },
    { id: 2, check: 'Data Encryption', status: 'passed', score: 95 },
    { id: 3, check: 'Access Control', status: 'warning', score: 78 },
    { id: 4, check: 'Audit Logging', status: 'passed', score: 100 },
    { id: 5, check: 'Data Retention', status: 'failed', score: 45 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Compliance Report</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {complianceItems.map(item => (
          <div key={item.id} className="p-2 bg-gray-50 rounded text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              {item.status === 'passed' && <CheckCircle className="w-4 h-4 text-green-600" />}
              {item.status === 'warning' && <AlertCircle className="w-4 h-4 text-yellow-600" />}
              {item.status === 'failed' && <AlertCircle className="w-4 h-4 text-red-600" />}
              <span>{item.check}</span>
            </div>
            <Badge className={
              item.status === 'passed' ? 'bg-green-100 text-green-800' :
              item.status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }>
              {item.score}%
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}