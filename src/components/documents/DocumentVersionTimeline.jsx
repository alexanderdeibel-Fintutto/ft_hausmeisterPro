import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentVersionTimeline({ document }) {
  const [versions, setVersions] = useState([]);

  useEffect(() => {
    loadVersions();
  }, [document?.id]);

  const loadVersions = () => {
    // Simulate version history
    const mockVersions = [
      { id: 1, version: 'v1.0', date: '2026-01-20', author: 'Max Müller', size: '2.5 MB' },
      { id: 2, version: 'v1.1', date: '2026-01-22', author: 'Anna Schmidt', size: '2.7 MB', changes: '+5, -3' },
      { id: 3, version: 'v1.2', date: '2026-01-24', author: 'Tom Weber', size: '2.6 MB', changes: '+2, -1' }
    ];
    setVersions(mockVersions);
  };

  const handleRestore = (version) => {
    toast.success(`Version ${version.version} wird wiederhergestellt...`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Versions-Timeline ({versions.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {versions.map((version, idx) => (
            <div key={version.id} className="p-3 border border-gray-200 rounded relative">
              {idx === 0 && (
                <Badge className="absolute -top-2 left-4 bg-green-100 text-green-800 text-xs">
                  Aktuell
                </Badge>
              )}

              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <p className="text-xs font-bold text-gray-900">{version.version}</p>
                  <p className="text-xs text-gray-500">{version.date} • {version.author}</p>
                </div>
                <Badge variant="outline" className="text-xs">{version.size}</Badge>
              </div>

              {version.changes && (
                <p className="text-xs text-gray-600 mb-2">Änderungen: {version.changes}</p>
              )}

              <Button
                onClick={() => handleRestore(version)}
                size="sm"
                variant="outline"
                className="w-full gap-1 text-xs"
              >
                <RotateCcw className="w-3 h-3" />
                Wiederherstellen
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}