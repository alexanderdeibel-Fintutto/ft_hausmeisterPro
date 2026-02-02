import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader, Lightbulb } from 'lucide-react';

export default function AIInsightsEngine() {
  const [insights, setInsights] = useState([
    { id: 1, type: 'optimization', text: '89% der Dokumente könnten komprimiert werden', confidence: 89 },
    { id: 2, type: 'security', text: 'Sensible Daten in 12 Dokumenten erkannt', confidence: 94 },
    { id: 3, type: 'efficiency', text: 'Automatisierungspotential: 45% Zeitersparnis', confidence: 76 },
    { id: 4, type: 'trend', text: 'Upload-Trend: +23% vs. letzte Woche', confidence: 92 }
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-yellow-600" />
          AI Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {insights.map(insight => (
          <div key={insight.id} className="p-2 bg-gradient-to-r from-blue-50 to-purple-50 rounded text-xs border-l-2 border-blue-400">
            <div className="flex items-start justify-between mb-1">
              <p className="text-gray-900 font-medium flex-1">{insight.text}</p>
              <Badge className="bg-blue-100 text-blue-800 text-xs">{insight.confidence}%</Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}