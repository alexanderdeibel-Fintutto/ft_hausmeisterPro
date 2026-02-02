import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, HardDrive, Loader } from 'lucide-react';
import { toast } from 'sonner';
import { useDocumentsCacheBatch } from '../hooks/useDocumentCache';

export default function DocumentCacheManager() {
  const [cacheSize, setCacheSize] = useState(0);
  const [cachedCount, setCachedCount] = useState(0);
  const [isCleaning, setIsCleaning] = useState(false);
  const { getAllCachedDocuments, clearAllCache } = useDocumentsCacheBatch();

  useEffect(() => {
    updateCacheInfo();
  }, []);

  const updateCacheInfo = () => {
    try {
      const cached = getAllCachedDocuments();
      setCachedCount(cached.length);
      
      let size = 0;
      for (let key in localStorage) {
        if (key.startsWith('doc_cache_')) {
          size += localStorage.getItem(key).length;
        }
      }
      setCacheSize((size / 1024 / 1024).toFixed(2));
    } catch (error) {
      console.error('Cache info error:', error);
    }
  };

  const handleClearCache = async () => {
    if (!confirm(`${cachedCount} Dokumente aus dem Cache löschen?`)) return;

    setIsCleaning(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      clearAllCache();
      setCacheSize(0);
      setCachedCount(0);
      toast.success('Cache geleert');
    } catch (error) {
      toast.error('Fehler beim Löschen des Cache');
    } finally {
      setIsCleaning(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <HardDrive className="w-4 h-4" />
          Cache-Verwaltung
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 bg-blue-50 rounded text-center">
            <p className="text-xs text-gray-600 mb-1">Zwischengespeichert</p>
            <p className="text-lg font-bold text-blue-900">{cachedCount}</p>
          </div>
          <div className="p-2 bg-purple-50 rounded text-center">
            <p className="text-xs text-gray-600 mb-1">Größe</p>
            <p className="text-lg font-bold text-purple-900">{cacheSize} MB</p>
          </div>
        </div>

        {/* Info */}
        <div className="p-2 bg-gray-50 rounded text-xs text-gray-600 space-y-1">
          <p>• Automatische Ablauf: 7 Tage</p>
          <p>• Offline-Zugriff aktiviert</p>
          <p>• Verbrauch: {cacheSize} MB</p>
        </div>

        {/* Clear Button */}
        <Button
          onClick={handleClearCache}
          disabled={isCleaning || cachedCount === 0}
          variant="destructive"
          className="w-full gap-2 text-xs"
        >
          {isCleaning ? (
            <>
              <Loader className="w-3 h-3 animate-spin" />
              Wird gelöscht...
            </>
          ) : (
            <>
              <Trash2 className="w-3 h-3" />
              Cache löschen
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}