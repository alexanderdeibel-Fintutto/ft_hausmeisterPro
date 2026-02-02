import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { HardDrive, Trash2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function OfflineFirstStorage() {
  const [storage, setStorage] = useState({
    used: 2400,
    total: 5000,
    documents: 245,
    cache: 1856,
    sync: 399,
    metadata: 145
  });

  useEffect(() => {
    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then(estimate => {
        const percentUsed = Math.round((estimate.usage / estimate.quota) * 100);
        console.log(`Storage: ${percentUsed}% used`);
      });
    }
  }, []);

  const percentage = (storage.used / storage.total) * 100;
  const remaining = storage.total - storage.used;

  const handleClearCache = () => {
    if (window.caches) {
      caches.keys().then(names => {
        names.forEach(name => caches.delete(name));
        toast.success('Cache geleert');
      });
    }
  };

  const handleOptimize = () => {
    toast.success('Speicher wird optimiert...');
  };

  const items = [
    { name: 'Dokumente', size: storage.documents, icon: '📄', color: 'bg-blue-100' },
    { name: 'Cache', size: storage.cache, icon: '💾', color: 'bg-purple-100' },
    { name: 'Sync-Daten', size: storage.sync, icon: '🔄', color: 'bg-green-100' },
    { name: 'Metadaten', size: storage.metadata, icon: '📊', color: 'bg-yellow-100' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <HardDrive className="w-4 h-4" />
          Offline Speicher
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Usage */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-gray-600">
              {storage.used} MB / {storage.total} MB
            </span>
            <Badge className={percentage > 80 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
              {Math.round(percentage)}%
            </Badge>
          </div>
          <Progress value={percentage} className="h-2" />
          <p className="text-xs text-gray-500 mt-1">{remaining} MB verfügbar</p>
        </div>

        {/* Breakdown */}
        <div className="space-y-1">
          {items.map((item, idx) => (
            <div key={idx} className={`p-2 rounded ${item.color} text-xs flex items-center justify-between`}>
              <span className="flex items-center gap-2">
                <span>{item.icon}</span>
                {item.name}
              </span>
              <span className="font-medium">{item.size} MB</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            onClick={handleOptimize}
            size="sm"
            variant="outline"
            className="flex-1 gap-1 text-xs"
          >
            <Download className="w-3 h-3" />
            Optimieren
          </Button>
          <Button
            onClick={handleClearCache}
            size="sm"
            variant="outline"
            className="flex-1 gap-1 text-xs"
          >
            <Trash2 className="w-3 h-3" />
            Leeren
          </Button>
        </div>

        {/* Warning */}
        {percentage > 80 && (
          <div className="p-2 bg-red-50 border border-red-200 rounded text-xs text-red-800">
            Speicher fast voll. Löschen Sie alte Dokumente.
          </div>
        )}
      </CardContent>
    </Card>
  );
}