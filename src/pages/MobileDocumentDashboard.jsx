import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Plus, Settings, Wifi, WifiOff } from 'lucide-react';
import { toast } from 'sonner';
import DocumentMobileOptimized from '../components/documents/DocumentMobileOptimized';
import DocumentMobileSearch from '../components/documents/DocumentMobileSearch';
import DocumentTouchActions from '../components/documents/DocumentTouchActions';
import DocumentOfflineSyncManager from '../components/documents/DocumentOfflineSyncManager';
import DocumentMobileGallery from '../components/documents/DocumentMobileGallery';

export default function MobileDocumentDashboard() {
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    loadDocuments();

    window.addEventListener('online', () => setIsOnline(true));
    window.addEventListener('offline', () => setIsOnline(false));

    return () => {
      window.removeEventListener('online', () => setIsOnline(true));
      window.removeEventListener('offline', () => setIsOnline(false));
    };
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const user = await base44.auth.me();
      const docs = await base44.entities.Document.filter(
        { created_by: user.email },
        '-created_date',
        50
      );
      setDocuments(docs || []);
    } catch (error) {
      console.error('Load error:', error);
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-4 text-center text-gray-500">Lädt...</div>;
  }

  if (selectedDocument) {
    return (
      <DocumentMobileOptimized
        document={selectedDocument}
        onBack={() => setSelectedDocument(null)}
      />
    );
  }

  return (
    <div className="space-y-4 p-3 pb-20 max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dokumente</h1>
          <p className="text-xs text-gray-600">{documents.length} Dateien</p>
        </div>
        <Button size="sm" className="h-9 w-9 p-0">
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      {/* Status */}
      <div className="flex items-center gap-2 p-2 bg-blue-50 rounded">
        {isOnline ? (
          <>
            <Wifi className="w-4 h-4 text-green-600" />
            <span className="text-xs text-green-800">Online</span>
          </>
        ) : (
          <>
            <WifiOff className="w-4 h-4 text-red-600" />
            <span className="text-xs text-red-800">Offline</span>
          </>
        )}
      </div>

      {/* Search */}
      <DocumentMobileSearch documents={documents} onSelectDocument={setSelectedDocument} />

      {/* Sync Manager */}
      <DocumentOfflineSyncManager />

      {/* Documents List */}
      {documents.length > 0 ? (
        <div className="space-y-2">
          {documents.map(doc => (
            <DocumentTouchActions
              key={doc.id}
              document={doc}
              onShare={() => toast.success('Teilen aktiviert')}
              onArchive={() => toast.success('Archiviert')}
              onDelete={() => toast.success('Gelöscht')}
            />
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center border-dashed">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-600">Keine Dokumente</p>
        </Card>
      )}
    </div>
  );
}