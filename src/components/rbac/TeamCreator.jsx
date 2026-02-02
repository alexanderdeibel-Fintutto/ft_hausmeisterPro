import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Users, Plus } from 'lucide-react';

export default function TeamCreator() {
  const [teams] = useState([
    { id: 1, name: 'Engineering', members: 12, resources: ['prod-db', 'staging'] },
    { id: 2, name: 'Marketing', members: 5, resources: ['cms', 'analytics'] },
    { id: 3, name: 'Sales', members: 8, resources: ['crm'] }
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Users className="w-4 h-4" />
          Teams
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex gap-1">
          <Input placeholder="New team name..." className="text-xs h-8" />
          <Button size="sm" className="h-8 gap-1">
            <Plus className="w-3 h-3" />
          </Button>
        </div>
        <div className="space-y-1">
          {teams.map(t => (
            <div key={t.id} className="p-2 bg-gray-50 rounded text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium">{t.name}</span>
                <Badge className="bg-purple-100">{t.members} members</Badge>
              </div>
              <div className="flex flex-wrap gap-1">
                {t.resources.map(r => (
                  <Badge key={r} className="bg-blue-100 text-xs">{r}</Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}