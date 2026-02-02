import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ExternalLink, Share2 } from 'lucide-react';
import { toast } from 'sonner';

export default function CrossAppDocumentPicker({ currentApp, currentOrgId, onShared }) {
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [targetApp, setTargetApp] = useState('');
  const [targetOrgId, setTargetOrgId] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const apps = ['hausmeisterpro', 'mietrecht', 'core'];

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const docs = await base44.entities.Document.filter({
        org_id: currentOrgId
      });
      setDocuments(docs);
    } catch (error) {
      console.error('Load documents error:', error);
      toast.error('Fehler beim Laden der Dokumente');
    }
  };

  const handleShare = async () => {
    if (!selectedDoc || !targetApp || !email) {
      toast.error('Bitte alle Felder ausfüllen');
      return;
    }

    try {
      setLoading(true);
      await base44.functions.invoke('crossAppShareDocument', {
        documentId: selectedDoc.id,
        sourceApp: currentApp,
        targetApp,
        sourceOrgId: currentOrgId,
        targetOrgId: targetOrgId || currentOrgId,
        sharedWithEmail: email,
        accessLevel: 'view'
      });

      toast.success('Dokument erfolgreich geteilt!');
      setSelectedDoc(null);
      setEmail('');
      setTargetApp('');
      onShared?.();
    } catch (error) {
      console.error('Share error:', error);
      toast.error('Fehler beim Teilen');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-4 space-y-4 border-blue-200 bg-blue-50">
      <div className="flex items-center gap-2">
        <Share2 className="w-4 h-4 text-blue-600" />
        <h3 className="font-semibold text-gray-900">Apps übergreifend teilen</h3>
      </div>

      <div className="space-y-3">
        {/* Document Selection */}
        <Select value={selectedDoc?.id || ''} onValueChange={(id) => {
          setSelectedDoc(documents.find(d => d.id === id));
        }}>
          <SelectTrigger className="text-sm">
            <SelectValue placeholder="Dokument auswählen" />
          </SelectTrigger>
          <SelectContent>
            {documents.map(doc => (
              <SelectItem key={doc.id} value={doc.id}>
                {doc.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Target App */}
        <Select value={targetApp} onValueChange={setTargetApp}>
          <SelectTrigger className="text-sm">
            <SelectValue placeholder="Ziel-App" />
          </SelectTrigger>
          <SelectContent>
            {apps.filter(app => app !== currentApp).map(app => (
              <SelectItem key={app} value={app}>
                {app === 'hausmeisterpro' ? 'HausmeisterPro' : app === 'mietrecht' ? 'MietRecht' : 'Core'}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Email */}
        <input
          type="email"
          placeholder="Empfänger E-Mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />

        <Button
          onClick={handleShare}
          disabled={loading || !selectedDoc}
          size="sm"
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          <ExternalLink className="w-3 h-3 mr-2" />
          {loading ? 'Wird geteilt...' : 'Jetzt teilen'}
        </Button>
      </div>
    </Card>
  );
}