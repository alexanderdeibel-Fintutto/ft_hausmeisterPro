import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity } from 'lucide-react';

export default function ActivityStream() {
  const activities = [
    { id: 1, user: 'Sarah', action: 'uploaded', object: 'Q3 Report', time: '5 min ago', icon: '📤' },
    { id: 2, user: 'John', action: 'commented on', object: 'Budget.pdf', time: '12 min ago', icon: '💬' },
    { id: 3, user: 'Emma', action: 'shared', object: 'Presentation', time: '1 hour ago', icon: '🔗' },
    { id: 4, user: 'Sarah', action: 'archived', object: 'Old Files', time: '2 hours ago', icon: '📦' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Activity className="w-4 h-4" />
          Activity Feed
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {activities.map((a, idx) => (
          <div key={a.id} className={`p-2 rounded text-xs ${idx === 0 ? 'bg-blue-50 border-l-2 border-blue-400' : 'bg-gray-50'}`}>
            <div className="flex items-center gap-2 mb-1">
              <span>{a.icon}</span>
              <p className="font-medium">{a.user}</p>
              <Badge variant="outline" className="text-xs">{a.action}</Badge>
            </div>
            <p className="text-gray-700 ml-6">{a.object}</p>
            <p className="text-gray-500 text-xs ml-6">{a.time}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}