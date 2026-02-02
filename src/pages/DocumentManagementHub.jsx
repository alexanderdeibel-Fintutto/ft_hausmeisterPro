import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { AlertCircle, FileText, Lock, Zap, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';
import DocumentBatchOperations from '../components/documents/DocumentBatchOperations';
import DocumentVersionComparison from '../components/documents/DocumentVersionComparison';
import DocumentIntegrationHub from '../components/documents/DocumentIntegrationHub';
import DocumentNotificationSystem from '../components/documents/DocumentNotificationSystem';
import DocumentAuditTrail from '../components/documents/DocumentAuditTrail';
import DocumentSensitivityLabeling from '../components/documents/DocumentSensitivityLabeling';
import DocumentDLPEnforcement from '../components/documents/DocumentDLPEnforcement';
import DocumentGDPRCompliance from '../components/documents/DocumentGDPRCompliance';
import DocumentDigitalSignature from '../components/documents/DocumentDigitalSignature';
import DocumentContractAnalysis from '../components/documents/DocumentContractAnalysis';
import DocumentAccessRestrictions from '../components/documents/DocumentAccessRestrictions';
import DocumentAIAnalysis from '../components/documents/DocumentAIAnalysis';
import DocumentAISearch from '../components/documents/DocumentAISearch';
import DocumentAutoClassification from '../components/documents/DocumentAutoClassification';
import DocumentSmartSummary from '../components/documents/DocumentSmartSummary';
import DocumentWorkflowAutomation from '../components/documents/DocumentWorkflowAutomation';
import DocumentCollaborationPanel from '../components/documents/DocumentCollaborationPanel';
import DocumentTemplateManager from '../components/documents/DocumentTemplateManager';
import DocumentRetentionPolicy from '../components/documents/DocumentRetentionPolicy';

export default function DocumentManagementHub() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      const docs = await base44.entities.Document.filter(
        { created_by: currentUser.email },
        '-created_date',
        20
      );
      setDocuments(docs || []);
      if (docs?.length > 0) {
        setSelectedDocument(docs[0]);
      }
    } catch (error) {
      console.error('Load error:', error);
      toast.error('Fehler beim Laden der Dokumente');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Lädt...</div>;
  }

  if (documents.length === 0) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <Card className="border-dashed p-12 text-center">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Keine Dokumente</h2>
          <p className="text-gray-600">Laden Sie erst Dokumente hoch, um das Management-Hub zu nutzen</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <FileText className="w-8 h-8 text-blue-600" />
          Document Management Hub
        </h1>
        <p className="text-gray-600 mt-1">Enterprise-Dokumentenverwaltung mit KI, Sicherheit & Automation</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Document Selector */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Dokumente ({documents.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {documents.map(doc => (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedDocument(doc)}
                    className={`w-full text-left p-2 rounded transition text-xs ${
                      selectedDocument?.id === doc.id
                        ? 'bg-blue-100 border border-blue-300 font-medium text-blue-900'
                        : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <p className="truncate font-medium">{doc.title}</p>
                    <p className="text-gray-500 text-xs truncate">{doc.document_type}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Batch Operations */}
          <div className="mt-4">
            <DocumentBatchOperations documents={documents} />
          </div>
        </div>

        {/* Document Details & Features */}
        {selectedDocument && (
          <div className="lg:col-span-2 space-y-4">
            <Tabs defaultValue="info" className="w-full">
              <TabsList className="grid w-full grid-cols-5 mb-4">
                <TabsTrigger value="info" className="text-xs">Info</TabsTrigger>
                <TabsTrigger value="security" className="text-xs">Sicherheit</TabsTrigger>
                <TabsTrigger value="ai" className="text-xs">AI</TabsTrigger>
                <TabsTrigger value="automation" className="text-xs">Automation</TabsTrigger>
                <TabsTrigger value="integrations" className="text-xs">Integration</TabsTrigger>
              </TabsList>

              {/* Info Tab */}
              <TabsContent value="info" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">{selectedDocument.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs text-gray-700">
                    <p><strong>Beschreibung:</strong> {selectedDocument.description}</p>
                    <p><strong>Typ:</strong> {selectedDocument.document_type}</p>
                    <p><strong>Größe:</strong> {((selectedDocument.file_size || 0) / 1024 / 1024).toFixed(2)} MB</p>
                    <p><strong>Erstellt:</strong> {new Date(selectedDocument.created_date).toLocaleString('de-DE')}</p>
                  </CardContent>
                </Card>

                <DocumentSmartSummary document={selectedDocument} />
                <DocumentAutoClassification document={selectedDocument} onUpdate={setSelectedDocument} />
                <DocumentVersionComparison documentId={selectedDocument.id} />
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security" className="space-y-4">
                <DocumentSensitivityLabeling document={selectedDocument} />
                <DocumentDLPEnforcement document={selectedDocument} />
                <DocumentAccessRestrictions document={selectedDocument} />
                <DocumentGDPRCompliance document={selectedDocument} />
                <DocumentDigitalSignature document={selectedDocument} />
                <DocumentAuditTrail document={selectedDocument} />
              </TabsContent>

              {/* AI Tab */}
              <TabsContent value="ai" className="space-y-4">
                <DocumentAIAnalysis document={selectedDocument} />
                <DocumentContractAnalysis document={selectedDocument} />
                <DocumentAISearch documents={documents} onSelectDocument={setSelectedDocument} />
              </TabsContent>

              {/* Automation Tab */}
              <TabsContent value="automation" className="space-y-4">
                <DocumentWorkflowAutomation document={selectedDocument} />
                <DocumentRetentionPolicy document={selectedDocument} />
                <DocumentNotificationSystem document={selectedDocument} />
              </TabsContent>

              {/* Integrations Tab */}
              <TabsContent value="integrations" className="space-y-4">
                <DocumentIntegrationHub document={selectedDocument} />
                <DocumentCollaborationPanel document={selectedDocument} />
                <DocumentTemplateManager document={selectedDocument} />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}