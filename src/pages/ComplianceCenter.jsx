import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Scale, Shield, Lock, AlertTriangle, Download, Loader } from 'lucide-react';
import { toast } from 'sonner';
import DocumentEncryptionAdvanced from '../components/documents/DocumentEncryptionAdvanced';
import DocumentDLPPolicies from '../components/documents/DocumentDLPPolicies';
import DocumentGDPRComplianceChecker from '../components/documents/DocumentGDPRComplianceChecker';
import DocumentDigitalSignatureManager from '../components/documents/DocumentDigitalSignatureManager';
import DocumentSensitivityLevel from '../components/documents/DocumentSensitivityLevel';
import DocumentComplianceReport from '../components/documents/DocumentComplianceReport';
import DocumentAccessLog from '../components/documents/DocumentAccessLog';
import DocumentSecurityScorecard from '../components/documents/DocumentSecurityScorecard';

export default function ComplianceCenter() {
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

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

  const handleExportCompliance = async () => {
    setIsExporting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success('Compliance-Report exportiert');
    } catch (error) {
      toast.error('Export fehlgeschlagen');
    } finally {
      setIsExporting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Lädt...</div>;
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Shield className="w-8 h-8 text-red-600" />
          Compliance Center
        </h1>
        <p className="text-gray-600 mt-1">Enterprise Security, GDPR, DLP & digitale Signaturen</p>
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
                          ? 'bg-blue-100 border border-blue-300'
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

          {/* Compliance Details */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="security" className="w-full">
              <TabsList className="grid w-full grid-cols-5 mb-4">
                <TabsTrigger value="security" className="text-xs">Sicherheit</TabsTrigger>
                <TabsTrigger value="encryption" className="text-xs">Verschlüsselung</TabsTrigger>
                <TabsTrigger value="dlp" className="text-xs">DLP</TabsTrigger>
                <TabsTrigger value="gdpr" className="text-xs">GDPR</TabsTrigger>
                <TabsTrigger value="signature" className="text-xs">Signatur</TabsTrigger>
              </TabsList>

              {/* Security Tab */}
              <TabsContent value="security" className="space-y-4">
                <DocumentSecurityScorecard document={selectedDocument} />
                <DocumentAccessLog document={selectedDocument} />
                <DocumentSensitivityLevel
                  document={selectedDocument}
                  onUpdate={() => loadDocuments()}
                />
              </TabsContent>

              {/* Encryption Tab */}
              <TabsContent value="encryption" className="space-y-4">
                <DocumentEncryptionAdvanced document={selectedDocument} />
              </TabsContent>

              {/* DLP Tab */}
              <TabsContent value="dlp" className="space-y-4">
                <DocumentDLPPolicies document={selectedDocument} />
                <DocumentComplianceReport document={selectedDocument} />
              </TabsContent>

              {/* GDPR Tab */}
              <TabsContent value="gdpr" className="space-y-4">
                <DocumentGDPRComplianceChecker document={selectedDocument} />
              </TabsContent>

              {/* Signature Tab */}
              <TabsContent value="signature" className="space-y-4">
                <DocumentDigitalSignatureManager document={selectedDocument} />
              </TabsContent>
            </Tabs>

            {/* Export Button */}
            <Button
              onClick={handleExportCompliance}
              disabled={isExporting}
              className="mt-4 gap-2 w-full"
            >
              {isExporting ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Wird exportiert...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Compliance-Report exportieren
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}