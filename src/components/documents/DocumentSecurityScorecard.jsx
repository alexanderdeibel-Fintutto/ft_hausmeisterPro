import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Shield, Lock, Eye, AlertTriangle } from 'lucide-react';

export default function DocumentSecurityScorecard({ document }) {
  const [metrics] = useState({
    encryption: 100,
    accessControl: 95,
    auditTrail: 90,
    dlpPolicies: 85,
    compliance: 92
  });

  const average = Math.round(Object.values(metrics).reduce((a, b) => a + b) / Object.keys(metrics).length);

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Shield className="w-4 h-4" />
          Security Score
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Score */}
        <div className="text-center p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded">
          <div className={`text-3xl font-bold mb-1 ${getScoreColor(average)}`}>
            {average}/100
          </div>
          <p className="text-xs text-gray-600">Sicherheitsbewertung</p>
        </div>

        {/* Metrics */}
        <div className="space-y-3">
          {Object.entries(metrics).map(([key, value]) => (
            <div key={key}>
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs font-medium text-gray-700 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </p>
                <Badge className={`text-xs ${getScoreColor(value)}`}>
                  {value}%
                </Badge>
              </div>
              <Progress value={value} className="h-2" />
            </div>
          ))}
        </div>

        {/* Alert */}
        <div className="p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-bold">DLP-Richtlinien optimieren</p>
            <p>Sicherheitsscore um 8 Punkte erhöhbar</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}