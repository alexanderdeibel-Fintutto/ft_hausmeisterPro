import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Code2, Download } from 'lucide-react';

export default function SDKManager() {
  const sdks = [
    { lang: 'JavaScript', version: '2.1.5', downloads: 12500, status: 'stable' },
    { lang: 'Python', version: '1.8.2', downloads: 8900, status: 'stable' },
    { lang: 'Go', version: '0.9.1', downloads: 3400, status: 'beta' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Code2 className="w-4 h-4" />
          SDK Libraries
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {sdks.map((s, idx) => (
          <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{s.lang}</span>
                <Badge className="bg-blue-100">{s.version}</Badge>
              </div>
              <Button variant="ghost" size="sm" className="h-6 px-2">
                <Download className="w-3 h-3" />
              </Button>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>{s.downloads.toLocaleString()} downloads</span>
              <Badge className={s.status === 'stable' ? 'bg-green-100' : 'bg-yellow-100'}>
                {s.status}
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}