import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Plus, Edit } from 'lucide-react';

export default function RoleManager() {
  const [roles] = useState([
    { id: 1, name: 'Admin', users: 3, permissions: ['read', 'write', 'delete', 'admin'] },
    { id: 2, name: 'Manager', users: 8, permissions: ['read', 'write', 'approve'] },
    { id: 3, name: 'Viewer', users: 24, permissions: ['read'] }
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Roles & Permissions
          </span>
          <Button size="sm" className="h-7 gap-1">
            <Plus className="w-3 h-3" />
            New Role
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {roles.map(r => (
          <div key={r.id} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium">{r.name}</span>
              <div className="flex items-center gap-2">
                <Badge className="bg-blue-100">{r.users} users</Badge>
                <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                  <Edit className="w-3 h-3" />
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1">
              {r.permissions.map(p => (
                <Badge key={p} className="bg-green-100 text-xs">{p}</Badge>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}