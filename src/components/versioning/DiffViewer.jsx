import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function DiffViewer() {
  const changes = [
    { type: 'added', line: '+12 lines added', color: 'text-green-700' },
    { type: 'removed', line: '-8 lines removed', color: 'text-red-700' },
    { type: 'modified', line: '~5 lines modified', color: 'text-yellow-700' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Version Diff</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 font-mono text-xs">
        <div className="bg-gray-50 p-2 rounded max-h-40 overflow-y-auto">
          {changes.map((c, idx) => (
            <div key={idx} className={`${c.color}`}>
              {c.line}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Badge className="bg-green-100 text-green-800">+12</Badge>
          <Badge className="bg-red-100 text-red-800">-8</Badge>
          <Badge className="bg-yellow-100 text-yellow-800">~5</Badge>
        </div>
      </CardContent>
    </Card>
  );
}