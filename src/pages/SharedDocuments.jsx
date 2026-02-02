import React, { useState, useEffect } from 'react';
import { supabase } from '../components/services/supabase';
import useAuth from '../components/useAuth';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Download, Lock, Eye, Download as DownloadIcon } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';

export default function SharedDocuments() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSharedDocuments();
  }, [user?.email]);

  const loadSharedDocuments = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('document_shares')
        .select(`
          *,
          documents:document_id(*)
        `)
        .eq('shared_with_email', user.email)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error('Error loading documents:', error);
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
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

  const accessIcons = {
    view: '👁️',
    download: '⬇️',
    edit: '✏️'
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="animate-pulse text-gray-600">Wird geladen...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-20">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Freigegebene Dokumente</h1>
          <p className="text-gray-600">
            Dokumente, die andere Nutzer mit Ihnen geteilt haben
          </p>
        </div>

        {/* Documents */}
        <div className="grid gap-4">
          {documents.length === 0 ? (
            <Card className="p-8 text-center">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-600 mb-1">Keine freigegebenen Dokumente</p>
              <p className="text-sm text-gray-500">
                Andere können Dokumente mit Ihnen teilen
              </p>
            </Card>
          ) : (
            documents.map(share => {
              const doc = share.documents[0];
              const isExpired = share.expires_at && new Date(share.expires_at) < new Date();

              return (
                <Card key={share.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xl">{typeIcons[doc.document_type] || '📄'}</span>
                        <h3 className="font-bold text-gray-900">{doc.title}</h3>
                        {isExpired && (
                          <Badge variant="outline" className="text-red-600 border-red-300">
                            Abgelaufen
                          </Badge>
                        )}
                      </div>

                      {doc.description && (
                        <p className="text-sm text-gray-600 mb-2">{doc.description}</p>
                      )}

                      <div className="flex flex-wrap gap-2 mb-3">
                        <Badge variant="outline" className="text-xs">
                          {doc.document_type}
                        </Badge>
                        <Badge variant="outline" className="text-xs flex items-center gap-1">
                          {accessIcons[share.access_level]} {share.access_level === 'view' ? 'Ansicht' : share.access_level === 'download' ? 'Download' : 'Bearbeitung'}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {(doc.file_size / 1024).toFixed(1)} KB
                        </span>
                        {share.expires_at && (
                          <span className="text-xs text-gray-500">
                            ✓ {format(new Date(share.expires_at), 'd. MMM yyyy', { locale: de })}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-gray-500">
                        von <strong>{share.shared_by_name}</strong> am {format(new Date(share.created_at), 'd. MMM HH:mm', { locale: de })}
                      </p>
                    </div>

                    <div className="ml-4">
                      {!isExpired && (share.access_level === 'download' || share.access_level === 'edit') ? (
                        <Button
                          onClick={() => window.open(doc.file_url, '_blank')}
                          className="bg-blue-600 hover:bg-blue-700"
                          size="sm"
                        >
                          <DownloadIcon className="w-4 h-4 mr-2" />
                          Herunterladen
                        </Button>
                      ) : !isExpired ? (
                        <Button variant="outline" size="sm" disabled>
                          <Eye className="w-4 h-4 mr-2" />
                          Ansicht
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" disabled>
                          <Lock className="w-4 h-4 mr-2" />
                          Abgelaufen
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>

        {/* Info */}
        <Card className="p-4 bg-blue-50 border-blue-200">
          <p className="text-sm text-blue-900">
            <strong>💡 Hinweis:</strong> Ihre Zugriffsmöglichkeiten richten sich nach dem Zugriffslevel, den der Freigeber festgelegt hat. Abgelaufene Freigaben können nicht mehr heruntergeladen werden.
          </p>
        </Card>
      </div>
    </div>
  );
}