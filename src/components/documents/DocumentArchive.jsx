import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Archive, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentArchive({ orgId, buildingId }) {
  const [archivedDocs, setArchivedDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadArchivedDocuments();
  }, [orgId, buildingId]);

  const loadArchivedDocuments = async () => {
    try {
      setLoading(true);
      const docs = await base44.asServiceRole.entities.Document.filter({
        org_id: orgId,
        ...(buildingId && { building_id: buildingId }),
        is_archived: true
      }, '-created_date', 50);
      
      setArchivedDocs(docs);
    } catch (error) {
      console.error('Load error:', error);
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (docId) => {
    try {
      await base44.asServiceRole.entities.Document.update(docId, {
        is_archived: false
      });
      setArchivedDocs(archivedDocs.filter(d => d.id !== docId));
      toast.success('Dokument wiederhergestellt');
    } catch (error) {
      toast.error('Fehler beim Wiederherstellen');
    }
  };

  const handleDelete = async (docId) => {
    if (!window.confirm('Dauerhaft löschen?')) return;

    try {
      await base44.asServiceRole.entities.Document.delete(docId);
      setArchivedDocs(archivedDocs.filter(d => d.id !== docId));
      toast.success('Dokument gelöscht');
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  if (loading) {
    return <div className="text-center text-gray-500 py-4">Lädt...</div>;
  }

  if (archivedDocs.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-gray-500 py-8">
            <Archive className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>Keine archivierten Dokumente</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Archive className="w-5 h-5" />
          Archiv ({archivedDocs.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {archivedDocs.map(doc => (
            <div
              key={doc.id}
              className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{doc.title}</p>
                <p className="text-xs text-gray-500">
                  {new Date(doc.created_date).toLocaleDateString('de-DE')}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleRestore(doc.id)}
                  size="sm"
                  variant="outline"
                  className="gap-1"
                >
                  <RotateCcw className="w-4 h-4" />
                  Wiederherstellen
                </Button>
                <Button
                  onClick={() => handleDelete(doc.id)}
                  size="sm"
                  variant="ghost"
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}