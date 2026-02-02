import React, { useState } from 'react';
import { supabase } from '../services/supabase';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentSharingDialog({ document, orgId, currentUserEmail, onClose }) {
  const [recipients, setRecipients] = useState([]);
  const [email, setEmail] = useState('');
  const [accessLevel, setAccessLevel] = useState('view');
  const [expiresIn, setExpiresIn] = useState('never');
  const [loading, setLoading] = useState(false);
  const [shares, setShares] = useState([]);
  const [loadingShares, setLoadingShares] = useState(true);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    loadShares();
  }, [document.id]);

  const loadShares = async () => {
    try {
      setLoadingShares(true);
      const { data, error } = await supabase
        .from('document_shares')
        .select('*')
        .eq('document_id', document.id)
        .eq('status', 'active');

      if (error) throw error;
      setShares(data || []);
    } catch (error) {
      console.error('Error loading shares:', error);
    } finally {
      setLoadingShares(false);
    }
  };

  const calculateExpiry = () => {
    if (expiresIn === 'never') return null;
    const date = new Date();
    if (expiresIn === '1day') date.setDate(date.getDate() + 1);
    if (expiresIn === '7days') date.setDate(date.getDate() + 7);
    if (expiresIn === '30days') date.setDate(date.getDate() + 30);
    return date.toISOString();
  };

  const handleShare = async () => {
    if (!email.trim()) {
      toast.error('Bitte E-Mail eingeben');
      return;
    }

    try {
      setLoading(true);
      const { error } = await supabase.from('document_shares').insert({
        document_id: document.id,
        org_id: orgId,
        shared_with_email: email.trim().toLowerCase(),
        shared_with_user_id: email.trim().toLowerCase(),
        access_level: accessLevel,
        shared_by: currentUserEmail,
        shared_by_name: currentUserEmail,
        expires_at: calculateExpiry(),
        status: 'active'
      });

      if (error) throw error;
      toast.success('Dokument geteilt!');
      setEmail('');
      setAccessLevel('view');
      setExpiresIn('never');
      loadShares();
    } catch (error) {
      console.error('Share error:', error);
      toast.error('Fehler beim Teilen');
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeShare = async (shareId) => {
    try {
      const { error } = await supabase
        .from('document_shares')
        .update({ status: 'revoked' })
        .eq('id', shareId);

      if (error) throw error;
      toast.success('Freigabe widerrufen');
      loadShares();
    } catch (error) {
      console.error('Revoke error:', error);
      toast.error('Fehler beim Widerrufen');
    }
  };

  const shareLink = `${window.location.origin}/SharedDocuments?doc=${document.id}`;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="font-bold text-lg text-gray-900">{document.title} - Teilen</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Share Form */}
          <div className="space-y-3 pb-6 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900 text-sm">Mit anderen teilen</h3>

            <input
              type="email"
              placeholder="E-Mail-Adresse"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            />

            <div className="grid grid-cols-2 gap-2">
              <Select value={accessLevel} onValueChange={setAccessLevel}>
                <SelectTrigger className="text-sm">
                  <SelectValue placeholder="Zugriff" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="view">Ansicht</SelectItem>
                  <SelectItem value="download">Download</SelectItem>
                  <SelectItem value="edit">Bearbeitung</SelectItem>
                </SelectContent>
              </Select>

              <Select value={expiresIn} onValueChange={setExpiresIn}>
                <SelectTrigger className="text-sm">
                  <SelectValue placeholder="Ablauf" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="never">Immer</SelectItem>
                  <SelectItem value="1day">1 Tag</SelectItem>
                  <SelectItem value="7days">7 Tage</SelectItem>
                  <SelectItem value="30days">30 Tage</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleShare}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700"
              size="sm"
            >
              {loading ? 'Wird geteilt...' : 'Teilen'}
            </Button>
          </div>

          {/* Shared With */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900 text-sm">Geteilt mit ({shares.length})</h3>

            {loadingShares ? (
              <p className="text-xs text-gray-500">Wird geladen...</p>
            ) : shares.length === 0 ? (
              <p className="text-xs text-gray-500">Noch nicht geteilt</p>
            ) : (
              <div className="space-y-2">
                {shares.map(share => (
                  <div key={share.id} className="flex items-center justify-between bg-gray-50 p-3 rounded border border-gray-200">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{share.shared_with_email}</p>
                      <div className="flex gap-1 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {share.access_level === 'view' ? '👁️ Ansicht' : share.access_level === 'download' ? '⬇️ Download' : '✏️ Bearbeitung'}
                        </Badge>
                        {share.expires_at && (
                          <Badge variant="outline" className="text-xs">
                            {new Date(share.expires_at).toLocaleDateString('de-DE')}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleRevokeShare(share.id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Widerrufen
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Share Link */}
          <div className="space-y-2 pb-6 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900 text-sm">Freigabelink</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={shareLink}
                readOnly
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-xs bg-gray-50"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(shareLink);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                  toast.success('Kopiert!');
                }}
                className="px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded-md transition"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button onClick={onClose} variant="outline" className="w-full" size="sm">
            Schließen
          </Button>
        </div>
      </Card>
    </div>
  );
}