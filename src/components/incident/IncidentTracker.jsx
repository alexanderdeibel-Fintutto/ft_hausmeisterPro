import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertOctagon } from 'lucide-react';

export default function IncidentTracker() {
  const incidents = [
    { id: 'INC-001', title: 'Database Performance Degradation', severity: 'critical', status: 'investigating', time: '10 min ago' },
    { id: 'INC-002', title: 'API Rate Limit Exceeded', severity: 'high', status: 'monitoring', time: '45 min ago' },
    { id: 'INC-003', title: 'Email Service Delay', severity: 'medium', status: 'resolved', time: '2 hours ago' }
  ];

  const severityColors = {
    critical: 'bg-red-500 text-white',
    high: 'bg-orange-500 text-white',
    medium: 'bg-yellow-500 text-white'
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <AlertOctagon className="w-4 h-4" />
          Active Incidents
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {incidents.map(inc => (
          <div key={inc.id} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <Badge className="bg-gray-200">{inc.id}</Badge>
              <Badge className={severityColors[inc.severity]}>{inc.severity}</Badge>
            </div>
            <p className="font-medium">{inc.title}</p>
            <div className="flex justify-between text-gray-600 mt-1">
              <span>{inc.status}</span>
              <span>{inc.time}</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}