import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb } from 'lucide-react';

export default function SmartRecommendations() {
  const recommendations = [
    { id: 1, text: 'Check related Q2 report', confidence: 92, category: 'trending' },
    { id: 2, text: 'Share with Finance Team', confidence: 87, category: 'action' },
    { id: 3, text: 'Archive old versions', confidence: 78, category: 'maintenance' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Lightbulb className="w-4 h-4" />
          AI Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {recommendations.map(r => (
          <div key={r.id} className="p-1.5 bg-gradient-to-r from-blue-50 to-purple-50 rounded text-xs flex items-center justify-between">
            <span>{r.text}</span>
            <Badge className="text-xs">{r.confidence}%</Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}