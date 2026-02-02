import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { History, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentVersionHistory({ documentId, fileName }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVersions();
  }, [documentId]);

  const loadVersions = async () => {
    try {
      setLoading(true);
      // Fetch version history (requires VersionHistory entity)
      const versionHistory = await base44.asServiceRole.entities.VersionHistory?.filter?.({
        document_id: documentId
      }, '-created_date', 20) || [];

      setVersions(versionHistory);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadVersion = (version) => {
    if (version.file_url) {
      window.open(version.file_url, '_blank');
      toast.success('Download gestartet');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5" />
          Versionshistorie
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center text-gray-500 py-4">Lädt...</div>
        ) : versions.length === 0 ? (
          <p className="text-center text-gray-500 py-4">Nur eine Version vorhanden</p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {versions.map((version, i) => (
              <div
                key={version.id || i}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">
                    Version {version.version_number || i + 1}
                  </p>
                  <p className="text-xs text-gray-600">
                    Von: {version.created_by || 'System'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(version.created_date).toLocaleString('de-DE')}
                  </p>
                </div>
                {version.file_url && (
                  <Button
                    onClick={() => handleDownloadVersion(version)}
                    size="sm"
                    variant="outline"
                    className="gap-1"
                  >
                    <Download className="w-4 h-4" />
                    Laden
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}