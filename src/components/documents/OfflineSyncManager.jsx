import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Download, Check, Cloud } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function OfflineSyncManager({ orgId }) {
  const [syncedDocs, setSyncedDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [storageUsed, setStorageUsed] = useState(0);

  useEffect(() => {
    loadSyncStatus();
  }, []);

  const loadSyncStatus = async () => {
    try {
      const cached = localStorage.getItem(`offline_sync_${orgId}`);
      if (cached) {
        const syncData = JSON.parse(cached);
        setSyncedDocs(syncData.documents || []);
        // Estimate storage
        const size = new Blob([cached]).size;
        setStorageUsed((size / 1024 / 1024).toFixed(2));
      }
    } catch (error) {
      console.error('Error loading sync status:', error);
    }
  };

  const handleSyncDocuments = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('documentOfflineSync', {
        orgId,
        syncAction: 'prepare'
      });

      localStorage.setItem(
        `offline_sync_${orgId}`,
        JSON.stringify(response.data)
      );

      setSyncedDocs(response.data.documents || []);
      toast.success(`${response.data.documentsCount} Dokumente synchronisiert`);
      loadSyncStatus();
    } catch (error) {
      console.error('Sync error:', error);
      toast.error('Fehler beim Synchronisieren');
    } finally {
      setLoading(false);
    }
  };

  const handleClearCache = () => {
    if (!confirm('Cache wirklich löschen?')) return;

    localStorage.removeItem(`offline_sync_${orgId}`);
    setSyncedDocs([]);
    setStorageUsed(0);
    toast.success('Cache gelöscht');
  };

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
          <Cloud className="w-4 h-4" />
          Offline-Synchronisierung
        </h4>
      </div>

      <div className="space-y-2 text-xs text-gray-600">
        <p>Synchronisierte Dokumente: {syncedDocs.length}</p>
        <p>Speichernutzung: {storageUsed} MB</p>
      </div>

      {syncedDocs.length > 0 && (
        <div className="max-h-24 overflow-y-auto space-y-1 border rounded p-2 bg-gray-50">
          {syncedDocs.map(doc => (
            <div key={doc.id} className="flex items-center gap-2 text-xs">
              <Check className="w-3 h-3 text-green-600 flex-shrink-0" />
              <span className="truncate text-gray-700">{doc.title}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Button
          onClick={handleSyncDocuments}
          disabled={loading}
          size="sm"
          className="flex-1 h-8"
        >
          <Download className="w-3 h-3 mr-1" />
          {loading ? 'Synchronisiere...' : 'Synchronisieren'}
        </Button>

        {syncedDocs.length > 0 && (
          <Button
            onClick={handleClearCache}
            variant="outline"
            size="sm"
            className="h-8"
          >
            Löschen
          </Button>
        )}
      </div>
    </Card>
  );
}