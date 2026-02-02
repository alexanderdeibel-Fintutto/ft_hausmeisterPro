import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';

export default function LiveEditing() {
  const [activeUsers, setActiveUsers] = useState([
    { id: 1, name: 'Sarah', color: '#ef4444', cursorPos: 'Line 12' },
    { id: 2, name: 'John', color: '#3b82f6', cursorPos: 'Line 8' },
    { id: 3, name: 'Emma', color: '#10b981', cursorPos: 'Line 15' }
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Live Editing
          </span>
          <Badge className="bg-blue-100 text-blue-800">{activeUsers.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {activeUsers.map(user => (
          <div key={user.id} className="p-2 bg-gray-50 rounded text-xs flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: user.color }} />
            <span className="font-medium flex-1">{user.name}</span>
            <Badge variant="outline">{user.cursorPos}</Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}