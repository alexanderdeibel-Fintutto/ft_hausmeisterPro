import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Trash2, Share2, Download, Eye } from 'lucide-react';
import DocumentUploader from './DocumentUploader.jsx';
import DocumentSharingDialog from './DocumentSharingDialog.jsx';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';

export default function DocumentManager({ taskId, buildingId, orgId, currentUserEmail }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [sharingDocument, setSharingDocument] = useState(null);

  useEffect(() => {
    loadDocuments();
  }, [taskId, buildingId]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const query = supabase
        .from('documents')
        .select('*')
        .eq('org_id', orgId);

      if (taskId) {
        query = query.eq('task_id', taskId);
      } else if (buildingId) {
        query = query.eq('building_id', buildingId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error('Error loading documents:', error);
      toast.error('Fehler beim Laden der Dokumente');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (docId) => {
    try {
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', docId);

      if (error) throw error;
      setDocuments(documents.filter(d => d.id !== docId));
      toast.success('Dokument gelöscht');
    } catch (error) {
      console.error('Error deleting document:', error);
      toast.error('Fehler beim Löschen');
    }
  };

  const typeIcons = {
    contract: '📋',
    inspection_report: '📊',
    invoice: '💰',
    maintenance_log: '🔧',
    receipt: '🧾',
    photo: '📷',
    certificate: '🏆',
    other: '📄'
  };

  return (
    <div className="space-y-4">
      {/* Upload Section */}
      <div className="flex gap-2 mb-4">
        <Button
          onClick={() => setShowUploader(!showUploader)}
          className="bg-blue-600 hover:bg-blue-700"
          size="sm"
        >
          + Dokument hochladen
        </Button>
      </div>

      {showUploader && (
        <DocumentUploader
          taskId={taskId}
          buildingId={buildingId}
          orgId={orgId}
          onUploadSuccess={() => {
            loadDocuments();
            setShowUploader(false);
          }}
        />
      )}

      {/* Document List */}
      {loading ? (
        <div className="text-center text-gray-500 text-sm">Wird geladen...</div>
      ) : documents.length === 0 ? (
        <p className="text-center text-gray-500 text-sm py-4">Keine Dokumente vorhanden</p>
      ) : (
        <div className="space-y-2">
          {documents.map(doc => (
            <Card key={doc.id} className="p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 flex items-center gap-3 min-w-0">
                  <span className="text-lg">{typeIcons[doc.document_type] || '📄'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate text-sm">{doc.title}</p>
                    <div className="flex gap-1 flex-wrap mt-1">
                      <Badge variant="outline" className="text-xs">{doc.document_type}</Badge>
                      <span className="text-xs text-gray-500">{(doc.file_size / 1024).toFixed(1)} KB</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-1">
                  <Button
                    onClick={() => window.open(doc.file_url, '_blank')}
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0"
                    title="Herunterladen"
                  >
                    <Download className="w-3 h-3" />
                  </Button>
                  <Button
                    onClick={() => setSharingDocument(doc)}
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0"
                    title="Teilen"
                  >
                    <Share2 className="w-3 h-3" />
                  </Button>
                  <Button
                    onClick={() => handleDelete(doc.id)}
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0 text-red-600"
                    title="Löschen"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Sharing Dialog */}
      {sharingDocument && (
        <DocumentSharingDialog
          document={sharingDocument}
          orgId={orgId}
          currentUserEmail={currentUserEmail}
          onClose={() => setSharingDocument(null)}
        />
      )}
    </div>
  );
}