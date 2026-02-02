import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Smartphone, Plus, Settings } from 'lucide-react';
import MobileDocumentViewer from '../components/mobile/MobileDocumentViewer';
import AdvancedOfflineSync from '../components/mobile/AdvancedOfflineSync';
import DocumentSyncQueue from '../components/mobile/DocumentSyncQueue';
import OfflineFirstStorage from '../components/mobile/OfflineFirstStorage';
import MobileDocumentSearch from '../components/mobile/MobileDocumentSearch';

export default function MobileDocumentHub() {
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [documents] = useState([
    { id: 1, title: 'Contract.pdf', size: '2.4 MB', modified: '2 hours ago' },
    { id: 2, title: 'Invoice.docx', size: '1.1 MB', modified: '5 hours ago' },
    { id: 3, title: 'Report.xlsx', size: '3.2 MB', modified: '1 day ago' }
  ]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between z-40">
        <h1 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-blue-600" />
          Mobile Hub
        </h1>
        <Button size="sm" variant="ghost" className="gap-1">
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      {/* Tabs */}
      <div className="p-4">
        <Tabs defaultValue="documents" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-4">
            <TabsTrigger value="documents" className="text-xs">Dokumente</TabsTrigger>
            <TabsTrigger value="sync" className="text-xs">Sync</TabsTrigger>
            <TabsTrigger value="queue" className="text-xs">Warteschlange</TabsTrigger>
            <TabsTrigger value="storage" className="text-xs">Speicher</TabsTrigger>
          </TabsList>

          {/* Documents Tab */}
          <TabsContent value="documents" className="space-y-3">
            <MobileDocumentSearch
              onSelectDocument={(doc) => {
                setSelectedDocument(doc);
                setViewerOpen(true);
              }}
            />

            <div className="space-y-2">
              {documents.map(doc => (
                <button
                  key={doc.id}
                  onClick={() => {
                    setSelectedDocument(doc);
                    setViewerOpen(true);
                  }}
                  className="w-full text-left p-3 bg-white rounded border hover:shadow transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 text-sm">{doc.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{doc.size} • {doc.modified}</p>
                    </div>
                    <span className="text-lg">📄</span>
                  </div>
                </button>
              ))}
            </div>

            <Button className="w-full gap-2">
              <Plus className="w-4 h-4" />
              Dokument hinzufügen
            </Button>
          </TabsContent>

          {/* Sync Tab */}
          <TabsContent value="sync">
            <AdvancedOfflineSync />
          </TabsContent>

          {/* Queue Tab */}
          <TabsContent value="queue">
            <DocumentSyncQueue />
          </TabsContent>

          {/* Storage Tab */}
          <TabsContent value="storage">
            <OfflineFirstStorage />
          </TabsContent>
        </Tabs>
      </div>

      {/* Viewer Modal */}
      {viewerOpen && (
        <MobileDocumentViewer
          document={selectedDocument}
          onClose={() => setViewerOpen(false)}
        />
      )}
    </div>
  );
}