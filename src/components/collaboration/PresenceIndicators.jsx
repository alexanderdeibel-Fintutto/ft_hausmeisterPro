import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function PresenceIndicators() {
  const presences = [
    { id: 1, name: 'Alice', action: 'typing', icon: '✏️', color: 'bg-blue-50' },
    { id: 2, name: 'Bob', action: 'viewing', icon: '👁️', color: 'bg-green-50' },
    { id: 3, name: 'Carol', action: 'commenting', icon: '💬', color: 'bg-purple-50' }
  ];

  return (
    <Card>
      <CardContent className="pt-4">
        <div className="space-y-1">
          {presences.map(p => (
            <div key={p.id} className={`p-2 rounded text-xs ${p.color}`}>
              <span>{p.icon} {p.name}</span>
              <Badge variant="outline" className="ml-2 text-xs">{p.action}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}