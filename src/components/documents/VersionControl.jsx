import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { History, Download, Undo2, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function VersionControl({ documentId, document, onVersionRestored }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(null);
  const [isRestoring, setIsRestoring] = useState(false);

  useEffect(() => {
    loadVersions();
  }, [documentId]);

  const loadVersions = async () => {
    try {
      setLoading(true);
      const versionHistory = await base44.asServiceRole.entities.VersionHistory.filter(
        { entity_id: documentId, entity_type: 'Document' },
        '-created_date',
        50
      );
      setVersions(versionHistory || []);
    } catch (error) {
      console.error('Load error:', error);
      toast.error('Fehler beim Laden der Versionshistorie');
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreVersion = async (version) => {
    if (!confirm(`Wirklich auf Version ${version.version_number} zurückgreifen?`)) return;

    setIsRestoring(true);
    try {
      // Restore document to previous version
      await base44.asServiceRole.entities.Document.update(documentId, {
        file_url: version.changes?.file_url || document.file_url,
        updated_date: new Date().toISOString()
      });

      // Log the restoration
      await base44.asServiceRole.entities.VersionHistory.create({
        entity_type: 'Document',
        entity_id: documentId,
        version_number: (versions[0]?.version_number || 0) + 1,
        user_email: (await base44.auth.me()).email,
        change_type: 'restored',
        change_summary: `Wiederhergestellt zu Version ${version.version_number}`,
        previous_values: { version_number: versions[0]?.version_number },
        changes: { restored_from_version: version.version_number }
      });

      toast.success(`Wiederhergestellt zu Version ${version.version_number}`);
      loadVersions();
      onVersionRestored?.();
    } catch (error) {
      console.error('Restore error:', error);
      toast.error('Fehler beim Wiederherstellen der Version');
    } finally {
      setIsRestoring(false);
    }
  };

  const handleDownloadVersion = (version) => {
    if (version.changes?.file_url) {
      window.open(version.changes.file_url, '_blank');
    }
  };

  const getChangeTypeColor = (type) => {
    return type === 'created' ? 'bg-green-100 text-green-800' :
           type === 'updated' ? 'bg-blue-100 text-blue-800' :
           type === 'deleted' ? 'bg-red-100 text-red-800' :
           'bg-purple-100 text-purple-800';
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Lädt...</div>;
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <History className="w-4 h-4" />
            Versionskontrolle ({versions.length} Versionen)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {versions.length === 0 ? (
            <p className="text-center text-gray-500 py-4 text-sm">Keine Versionen vorhanden</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {versions.map((version, idx) => (
                <div key={version.id} className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-sm text-gray-900">
                          Version {version.version_number}
                          {idx === 0 && <Badge className="ml-2 text-xs">Aktuell</Badge>}
                        </p>
                      </div>
                      <p className="text-xs text-gray-600">
                        {version.user_email || 'System'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(version.created_date).toLocaleString('de-DE')}
                      </p>
                    </div>
                    <Badge className={`text-xs ${getChangeTypeColor(version.change_type)}`}>
                      {version.change_type === 'created' ? 'Erstellt' :
                       version.change_type === 'updated' ? 'Aktualisiert' :
                       version.change_type === 'deleted' ? 'Gelöscht' :
                       'Wiederhergestellt'}
                    </Badge>
                  </div>

                  {version.change_summary && (
                    <p className="text-xs text-gray-700 mb-2 bg-gray-50 p-2 rounded">
                      {version.change_summary}
                    </p>
                  )}

                  <div className="flex gap-2">
                    {version.change_type !== 'deleted' && idx !== 0 && (
                      <Button
                        onClick={() => handleRestoreVersion(version)}
                        disabled={isRestoring}
                        size="sm"
                        variant="outline"
                        className="flex-1 gap-1 text-xs"
                      >
                        <Undo2 className="w-3 h-3" />
                        Wiederherstellen
                      </Button>
                    )}
                    {version.changes?.file_url && (
                      <Button
                        onClick={() => handleDownloadVersion(version)}
                        size="sm"
                        variant="outline"
                        className="flex-1 gap-1 text-xs"
                      >
                        <Download className="w-3 h-3" />
                        Laden
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}