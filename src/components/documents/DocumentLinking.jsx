import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Link2, Trash2, Plus, Loader } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentLinking({ document }) {
  const [links, setLinks] = useState(document?.document_links || []);
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [relationType, setRelationType] = useState('related');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [user, setUser] = useState(null);

  const LINK_TYPES = {
    related: 'Verwandt',
    parent: 'Übergeordnetes Dokument',
    child: 'Unterdokument',
    reference: 'Referenz',
    supersedes: 'Ersetzt',
    superseded_by: 'Ersetzt durch'
  };

  useEffect(() => {
    loadDocuments();
  }, [document?.org_id]);

  const loadDocuments = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      const docs = await base44.asServiceRole.entities.Document.filter(
        { org_id: document?.org_id },
        '-created_date',
        100
      );

      setDocuments(docs?.filter(d => d.id !== document?.id) || []);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddLink = async () => {
    if (!selectedDocId) {
      toast.error('Dokument erforderlich');
      return;
    }

    const targetDoc = documents.find(d => d.id === selectedDocId);
    if (!targetDoc) return;

    setIsSaving(true);
    try {
      const newLink = {
        linked_document_id: selectedDocId,
        linked_document_title: targetDoc.title,
        link_type: relationType,
        created_at: new Date().toISOString(),
        created_by: user?.email
      };

      const updatedLinks = [...links, newLink];

      await base44.asServiceRole.entities.Document.update(document.id, {
        document_links: updatedLinks
      });

      setLinks(updatedLinks);
      setSelectedDocId('');
      setRelationType('related');
      toast.success('Link hinzugefügt');
    } catch (error) {
      toast.error('Fehler beim Hinzufügen');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveLink = async (index) => {
    const updatedLinks = links.filter((_, i) => i !== index);

    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        document_links: updatedLinks
      });

      setLinks(updatedLinks);
      toast.success('Link entfernt');
    } catch (error) {
      toast.error('Fehler beim Entfernen');
    }
  };

  if (isLoading) {
    return <div className="text-center py-4 text-gray-500 text-sm">Lädt...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Link2 className="w-4 h-4" />
          Dokumentenlinks ({links.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add Link Form */}
        <div className="space-y-2 p-3 bg-gray-50 rounded">
          <Select value={selectedDocId} onValueChange={setSelectedDocId}>
            <SelectTrigger className="text-sm">
              <SelectValue placeholder="Dokument wählen..." />
            </SelectTrigger>
            <SelectContent>
              {documents.map(doc => (
                <SelectItem key={doc.id} value={doc.id}>
                  {doc.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={relationType} onValueChange={setRelationType}>
            <SelectTrigger className="text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(LINK_TYPES).map(([key, label]) => (
                <SelectItem key={key} value={key}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            onClick={handleAddLink}
            disabled={isSaving || !selectedDocId}
            className="w-full gap-2"
          >
            {isSaving ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Wird hinzugefügt...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Link hinzufügen
              </>
            )}
          </Button>
        </div>

        {/* Links List */}
        {links.length > 0 ? (
          <div className="space-y-2">
            {links.map((link, idx) => (
              <div key={idx} className="p-3 border border-gray-200 rounded flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-900">{link.linked_document_title}</p>
                  <Badge variant="secondary" className="text-xs mt-1">
                    {LINK_TYPES[link.link_type]}
                  </Badge>
                </div>
                <Button
                  onClick={() => handleRemoveLink(idx)}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-xs py-3">Keine Links</p>
        )}
      </CardContent>
    </Card>
  );
}