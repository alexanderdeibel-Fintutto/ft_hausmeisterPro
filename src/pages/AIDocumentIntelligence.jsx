import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Brain, FileText, Zap, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import DocumentAIOCR from '../components/documents/DocumentAIOCR';
import DocumentAITranslation from '../components/documents/DocumentAITranslation';
import DocumentAIContentAnalyzer from '../components/documents/DocumentAIContentAnalyzer';
import DocumentAIAutomationRules from '../components/documents/DocumentAIAutomationRules';
import DocumentAIPredictiveActions from '../components/documents/DocumentAIPredictiveActions';
import DocumentAIInsights from '../components/documents/DocumentAIInsights';
import DocumentAIAnalysis from '../components/documents/DocumentAIAnalysis';
import DocumentAISearch from '../components/documents/DocumentAISearch';

export default function AIDocumentIntelligence() {
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const user = await base44.auth.me();
      const docs = await base44.entities.Document.filter(
        { created_by: user.email },
        '-created_date',
        20
      );
      setDocuments(docs || []);
      if (docs?.length > 0) {
        setSelectedDocument(docs[0]);
      }
    } catch (error) {
      console.error('Load error:', error);
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Lädt...</div>;
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Brain className="w-8 h-8 text-purple-600" />
          AI Document Intelligence
        </h1>
        <p className="text-gray-600 mt-1">OCR, Übersetzung, Analyse & intelligente Automation</p>
      </div>

      {selectedDocument && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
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
                          ? 'bg-purple-100 border border-purple-300'
                          : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <p className="truncate font-medium">{doc.title}</p>
                      <p className="text-gray-500 text-xs">{doc.document_type}</p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Features */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="ocr" className="w-full">
              <TabsList className="grid w-full grid-cols-6 mb-4">
                <TabsTrigger value="ocr" className="text-xs">OCR</TabsTrigger>
                <TabsTrigger value="translate" className="text-xs">Übersetzen</TabsTrigger>
                <TabsTrigger value="analyze" className="text-xs">Analysieren</TabsTrigger>
                <TabsTrigger value="automation" className="text-xs">Automation</TabsTrigger>
                <TabsTrigger value="predict" className="text-xs">Vorschläge</TabsTrigger>
                <TabsTrigger value="insights" className="text-xs">Insights</TabsTrigger>
              </TabsList>

              {/* OCR Tab */}
              <TabsContent value="ocr" className="space-y-4">
                <DocumentAIOCR document={selectedDocument} />
              </TabsContent>

              {/* Translation Tab */}
              <TabsContent value="translate" className="space-y-4">
                <DocumentAITranslation document={selectedDocument} content={selectedDocument?.description} />
              </TabsContent>

              {/* Analysis Tab */}
              <TabsContent value="analyze" className="space-y-4">
                <DocumentAIContentAnalyzer document={selectedDocument} />
                <DocumentAIAnalysis document={selectedDocument} />
              </TabsContent>

              {/* Automation Tab */}
              <TabsContent value="automation" className="space-y-4">
                <DocumentAIAutomationRules document={selectedDocument} />
              </TabsContent>

              {/* Predictions Tab */}
              <TabsContent value="predict" className="space-y-4">
                <DocumentAIPredictiveActions document={selectedDocument} />
              </TabsContent>

              {/* Insights Tab */}
              <TabsContent value="insights" className="space-y-4">
                <DocumentAIInsights document={selectedDocument} documents={documents} />
                <DocumentAISearch documents={documents} onSelectDocument={setSelectedDocument} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      )}
    </div>
  );
}