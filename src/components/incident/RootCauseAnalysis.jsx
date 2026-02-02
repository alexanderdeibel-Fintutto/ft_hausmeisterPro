import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search } from 'lucide-react';

export default function RootCauseAnalysis() {
  const analyses = [
    { incident: 'INC-001', rootCause: 'Inefficient database query', impact: 'High', resolved: false },
    { incident: 'INC-002', rootCause: 'Sudden traffic spike', impact: 'Medium', resolved: true }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Search className="w-4 h-4" />
          Root Cause Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {analyses.map((a, idx) => (
          <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <Badge className="bg-gray-200">{a.incident}</Badge>
              <Badge className={a.resolved ? 'bg-green-100' : 'bg-yellow-100'}>
                {a.resolved ? 'Fixed' : 'In Progress'}
              </Badge>
            </div>
            <p className="font-medium">{a.rootCause}</p>
            <p className="text-gray-600 mt-1">Impact: {a.impact}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}