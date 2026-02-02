import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Shield, Zap } from 'lucide-react';

export default function AdvancedThreatDetection() {
  const threats = [
    { id: 1, type: 'Unusual Access', severity: 'high', time: '2 min ago', action: 'blocked' },
    { id: 2, type: 'Large Export', severity: 'medium', time: '15 min ago', action: 'flagged' },
    { id: 3, type: 'Failed Login (5x)', severity: 'high', time: '1 hour ago', action: 'locked' },
    { id: 4, type: 'Malware Scan', severity: 'low', time: '3 hours ago', action: 'clean' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Shield className="w-4 h-4 text-red-600" />
          Threat Detection
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 max-h-48 overflow-y-auto">
        {threats.map(threat => (
          <div key={threat.id} className={`p-2 rounded border-l-4 text-xs ${
            threat.severity === 'high' ? 'bg-red-50 border-red-400' :
            threat.severity === 'medium' ? 'bg-yellow-50 border-yellow-400' :
            'bg-green-50 border-green-400'
          }`}>
            <div className="flex items-start justify-between">
              <p className="font-medium text-gray-900">{threat.type}</p>
              <Badge className={
                threat.severity === 'high' ? 'bg-red-100 text-red-800' :
                threat.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-green-100 text-green-800'
              }>
                {threat.action}
              </Badge>
            </div>
            <p className="text-gray-600 text-xs mt-1">{threat.time}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}