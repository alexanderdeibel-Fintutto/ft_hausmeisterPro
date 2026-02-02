import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RotateCcw, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function RollbackUI() {
  const [versions] = useState([
    { id: 1, name: 'v2.1 Current', date: '2 hours ago', size: '2.4MB', author: 'Sarah' },
    { id: 2, name: 'v2.0 Stable', date: '1 day ago', size: '2.3MB', author: 'John' },
    { id: 3, name: 'v1.9 Archive', date: '3 days ago', size: '2.1MB', author: 'Emma' }
  ]);

  const handleRollback = (version) => {
    toast.success(`Zurückgerollt zu ${version.name}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Version History
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {versions.map(v => (
          <div key={v.id} className={`p-2 rounded text-xs ${v.id === 1 ? 'bg-blue-50 border-l-2 border-blue-400' : 'bg-gray-50'}`}>
            <div className="flex items-center justify-between mb-1">
              <p className="font-medium">{v.name}</p>
              <Badge variant="outline">{v.size}</Badge>
            </div>
            <p className="text-gray-600 text-xs">{v.date} by {v.author}</p>
            {v.id !== 1 && (
              <Button onClick={() => handleRollback(v)} size="sm" variant="ghost" className="w-full h-6 text-xs mt-1 gap-1">
                <RotateCcw className="w-3 h-3" />
                Rollback
              </Button>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}