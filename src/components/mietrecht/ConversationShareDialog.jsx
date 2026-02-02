import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Copy, Check, Loader } from 'lucide-react';
import { toast } from 'sonner';

export default function ConversationShareDialog({ conversationId, isOpen, onClose }) {
  const [creating, setCreating] = useState(false);
  const [shareUrl, setShareUrl] = useState(null);
  const [copied, setCopied] = useState(false);
  const [password, setPassword] = useState('');
  const [expiresInDays, setExpiresInDays] = useState(7);
  const [usePassword, setUsePassword] = useState(false);

  const handleCreateShare = async () => {
    setCreating(true);
    try {
      const response = await base44.functions.invoke('shareConversation', {
        conversationId,
        password: usePassword ? password : null,
        expiresInDays: expiresInDays > 0 ? expiresInDays : null
      });

      if (response.data.success) {
        setShareUrl(response.data.shareUrl);
        toast.success('Share-Link erstellt');
      }
    } catch (err) {
      toast.error('Fehler beim Erstellen des Links');
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const copyToClipboard = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Konversation teilen</DialogTitle>
        </DialogHeader>

        {!shareUrl ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ablauf (Tage)
              </label>
              <Input
                type="number"
                min="1"
                max="365"
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(parseInt(e.target.value))}
                disabled={creating}
              />
              <p className="text-xs text-gray-500 mt-1">0 = kein Ablauf</p>
            </div>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={usePassword}
                onChange={(e) => setUsePassword(e.target.checked)}
                disabled={creating}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700">Mit Passwort schützen</span>
            </label>

            {usePassword && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Passwort
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Sicheres Passwort"
                  disabled={creating}
                />
              </div>
            )}

            <Button
              onClick={handleCreateShare}
              disabled={creating || (usePassword && !password)}
              className="w-full"
            >
              {creating ? (
                <Loader className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Link erstellen
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-900 font-medium mb-2">✓ Link erstellt</p>
            </div>

            <div className="flex gap-2">
              <Input
                readOnly
                value={shareUrl}
                className="bg-gray-50"
              />
              <Button
                size="icon"
                onClick={copyToClipboard}
                variant="outline"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>

            <p className="text-xs text-gray-500">
              {usePassword && '🔒 Mit Passwort geschützt'}
              {expiresInDays > 0 && ` • Läuft in ${expiresInDays} Tagen ab`}
            </p>

            <Button onClick={onClose} variant="outline" className="w-full">
              Schließen
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}