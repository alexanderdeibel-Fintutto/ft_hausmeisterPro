import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Share2, Upload, Download, Trash2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import CrossAppSharedDocuments from '../components/documents/CrossAppSharedDocuments';
import CrossAppDocumentPicker from '../components/documents/CrossAppDocumentPicker';
import DocumentShareIndicator from '../components/documents/DocumentShareIndicator';
import ShareMessageDialog from '../components/documents/ShareMessageDialog';
import DocumentTaggingUI from '../components/documents/DocumentTaggingUI';
import DocumentQuickActions from '../components/documents/DocumentQuickActions';
import DocumentEncryptionStatus from '../components/documents/DocumentEncryptionStatus';
import DocumentSearch from '../components/documents/DocumentSearch';
import DocumentArchive from '../components/documents/DocumentArchive';
import DocumentComments from '../components/documents/DocumentComments';
import VersionControl from '../components/documents/VersionControl';
import VersionCompare from '../components/documents/VersionCompare';

export default function MyDocuments() {
  const [user, setUser] = useState(null);
  const [myDocuments, setMyDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentApp, setCurrentApp] = useState('core');
  const [error, setError] = useState(null);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedDocForShare, setSelectedDocForShare] = useState(null);
  const [searchFilters, setSearchFilters] = useState({ query: '', type: null, dateRange: 'all' });
  const [showArchive, setShowArchive] = useState(false);
  const [selectedDocForComments, setSelectedDocForComments] = useState(null);
  const [selectedDocForVersion, setSelectedDocForVersion] = useState(null);
  const [docVersions, setDocVersions] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setError(null);
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      // Get user's own documents
      const docs = await base44.entities.Document.filter({
        created_by: currentUser.email
      });

      setMyDocuments(docs);
    } catch (error) {
      console.error('Load error:', error);
      setError('Fehler beim Laden der Dokumente');
      if (loading) setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDocument = async (docId) => {
    if (!confirm('Wirklich löschen?')) return;

    try {
      await base44.entities.Document.delete(docId);
      setMyDocuments(myDocuments.filter(d => d.id !== docId));
      toast.success('Dokument gelöscht');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Fehler beim Löschen des Dokuments');
    }
  };

  const handleArchiveDocument = async (docId) => {
    try {
      await base44.entities.Document.update(docId, { is_archived: true });
      setMyDocuments(myDocuments.filter(d => d.id !== docId));
      toast.success('Dokument archiviert');
    } catch (error) {
      toast.error('Fehler beim Archivieren');
    }
  };

  const handleShareDocument = async (docId, shareData) => {
    try {
      await base44.asServiceRole.entities.DocumentShare.create({
        document_id: docId,
        source_app: currentApp,
        source_org_id: user?.org_id,
        shared_with_email: shareData.email,
        access_level: shareData.accessLevel,
        message: shareData.message,
        shared_by: user.email,
        shared_by_name: user.full_name,
        status: 'active'
      });
      toast.success('Dokument geteilt');
    } catch (error) {
      toast.error('Fehler beim Teilen');
      throw error;
    }
  };

  const handleSearchDocuments = (filters) => {
    setSearchFilters(filters);
  };

  const getFilteredDocuments = () => {
    let filtered = myDocuments;

    if (searchFilters.query) {
      const q = searchFilters.query.toLowerCase();
      filtered = filtered.filter(d =>
        d.title?.toLowerCase().includes(q) ||
        d.description?.toLowerCase().includes(q)
      );
    }

    if (searchFilters.type && searchFilters.type !== 'all') {
      filtered = filtered.filter(d => d.document_type === searchFilters.type);
    }

    return filtered;
  };

  const handleLoadVersions = async (docId) => {
    try {
      const versions = await base44.asServiceRole.entities.VersionHistory.filter(
        { entity_id: docId, entity_type: 'Document' },
        '-created_date',
        50
      );
      setDocVersions(versions || []);
      setSelectedDocForVersion(docId);
    } catch (error) {
      toast.error('Fehler beim Laden der Versionen');
    }
  };

  const refreshDocuments = async () => {
    setError(null);
    await loadData();
    toast.success('Aktualisiert');
  };

  if (loading && myDocuments.length === 0) {
    return <div className="p-8 text-center text-gray-500">Lädt...</div>;
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-6xl mx-auto">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-red-800">{error}</p>
            <Button
              onClick={refreshDocuments}
              size="sm"
              variant="ghost"
              className="text-red-600 hover:text-red-700 mt-2"
            >
              Erneut versuchen
            </Button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between flex-col sm:flex-row gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="w-8 h-8 text-blue-600" />
            Meine Dokumente
          </h1>
          <p className="text-gray-600 mt-1">Zentral alle deine Dokumente verwalten</p>
        </div>
        <Button
          onClick={refreshDocuments}
          size="sm"
          variant="outline"
        >
          Aktualisieren
        </Button>
      </div>

      <Tabs defaultValue="my-docs" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="my-docs">Meine Dokumente</TabsTrigger>
          <TabsTrigger value="shared-with-me">Mit mir geteilt</TabsTrigger>
          <TabsTrigger value="cross-share">Cross-App Teilen</TabsTrigger>
        </TabsList>

        {/* My Documents Tab */}
        <TabsContent value="my-docs" className="space-y-4">
          <div className="space-y-4">
            <DocumentSearch
              onSearch={handleSearchDocuments}
              documentTypes={['contract', 'inspection_report', 'invoice', 'maintenance_log', 'receipt', 'photo', 'certificate', 'other']}
              onReset={() => setSearchFilters({ query: '', type: null, dateRange: 'all' })}
            />

            <div className="flex gap-2">
              <Button
                onClick={() => setShowArchive(!showArchive)}
                variant="outline"
                size="sm"
              >
                {showArchive ? 'Zurück zu Dokumenten' : 'Archiv anzeigen'}
              </Button>
            </div>

            {showArchive ? (
              <DocumentArchive orgId={user?.org_id} buildingId={user?.building_id} />
            ) : getFilteredDocuments().length === 0 ? (
              <Card className="p-8 text-center border-dashed">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500">
                  {searchFilters.query ? 'Keine Dokumente gefunden' : 'Keine Dokumente noch hochgeladen'}
                </p>
              </Card>
            ) : (
              <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
                {getFilteredDocuments().map(doc => (
                  <Card key={doc.id} className="flex flex-col">
                    <CardContent className="pt-6 flex-1 space-y-4">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-semibold text-gray-900 truncate">{doc.title}</h3>
                          <DocumentShareIndicator documentId={doc.id} />
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2">{doc.description}</p>
                      </div>

                      <div className="flex items-center justify-between">
                        <DocumentEncryptionStatus isEncrypted={doc.is_encrypted} />
                        <Badge variant="outline" className="text-xs">{doc.document_type}</Badge>
                      </div>

                      {doc.tags && doc.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {doc.tags.slice(0, 3).map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                          ))}
                        </div>
                      )}

                      <p className="text-xs text-gray-500">
                        {new Date(doc.created_date).toLocaleDateString('de-DE')}
                      </p>

                      <div className="flex gap-2 pt-2 border-t flex-wrap">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => window.open(doc.file_url)}
                          className="flex-1 text-xs"
                          title="Herunterladen"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setSelectedDocForShare(doc);
                            setShareDialogOpen(true);
                          }}
                          className="flex-1 text-xs"
                          title="Teilen"
                        >
                          <Share2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleLoadVersions(doc.id)}
                          className="flex-1 text-xs"
                          title="Versionen"
                        >
                          <FileText className="w-4 h-4" />
                        </Button>
                        <DocumentQuickActions
                          document={doc}
                          onDelete={() => handleDeleteDocument(doc.id)}
                          onArchive={() => handleArchiveDocument(doc.id)}
                          onPreview={() => window.open(doc.file_url)}
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Shared with Me Tab */}
        <TabsContent value="shared-with-me">
          <CrossAppSharedDocuments />
        </TabsContent>

        {/* Cross-App Share Tab */}
        <TabsContent value="cross-share">
          {myDocuments.length > 0 ? (
            <CrossAppDocumentPicker 
              currentApp={currentApp}
              currentOrgId={user?.org_id}
              onShared={loadData}
            />
          ) : (
            <Card className="p-8 text-center border-dashed">
              <p className="text-gray-500">Keine Dokumente zum Teilen verfügbar</p>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Share Dialog */}
      {selectedDocForShare && (
        <ShareMessageDialog
          open={shareDialogOpen}
          onOpenChange={setShareDialogOpen}
          document={selectedDocForShare}
          onShare={(shareData) => handleShareDocument(selectedDocForShare.id, {
            email: shareData.email,
            accessLevel: shareData.accessLevel,
            message: shareData.message
          })}
        />
      )}

      {/* Comments Dialog */}
      {selectedDocForComments && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-96 overflow-y-auto">
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Kommentare zu {selectedDocForComments.title}</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedDocForComments(null)}
              >
                ×
              </Button>
            </CardHeader>
            <DocumentComments documentId={selectedDocForComments.id} />
          </Card>
        </div>
      )}

      {/* Version Control Modal */}
      {selectedDocForVersion && (() => {
        const doc = myDocuments.find(d => d.id === selectedDocForVersion);
        return doc ? (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <Card className="w-full max-w-2xl my-4">
              <CardHeader className="flex items-center justify-between">
                <CardTitle>Versionskontrolle: {doc.title}</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedDocForVersion(null)}
                >
                  ×
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <VersionControl
                  documentId={selectedDocForVersion}
                  document={doc}
                  onVersionRestored={() => loadData()}
                />
                {docVersions.length >= 2 && (
                  <VersionCompare versions={docVersions} />
                )}
              </CardContent>
            </Card>
          </div>
        ) : null;
      })()}
    </div>
  );
}