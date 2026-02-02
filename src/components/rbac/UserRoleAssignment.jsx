import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { UserCheck } from 'lucide-react';

export default function UserRoleAssignment() {
  const [assignments] = useState([
    { user: 'John Doe', email: 'john@example.com', role: 'Admin', team: 'Engineering' },
    { user: 'Jane Smith', email: 'jane@example.com', role: 'Manager', team: 'Marketing' },
    { user: 'Bob Wilson', email: 'bob@example.com', role: 'Viewer', team: 'Sales' }
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <UserCheck className="w-4 h-4" />
          User Assignments
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {assignments.map((a, idx) => (
          <div key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">{a.user.split(' ').map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{a.user}</p>
              <p className="text-xs text-gray-500 truncate">{a.email}</p>
            </div>
            <div className="flex flex-col gap-1">
              <Badge className="bg-green-100 text-xs">{a.role}</Badge>
              <Badge className="bg-blue-100 text-xs">{a.team}</Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}