import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageSquare, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function ShareMessageDialog({ open, onOpenChange, document, onShare }) {
  const [email, setEmail] = useState('');
  const [accessLevel, setAccessLevel] = useState('view');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleShare = async () => {
    if (!email.trim()) {
      toast.error('Email erforderlich');
      return;
    }

    setLoading(true);
    try {
      await onShare({
        email,
        accessLevel,
        message: message || undefined
      });

      // Reset form
      setEmail('');
      setAccessLevel('view');
      setMessage('');
      onOpenChange(false);
      toast.success('Dokument geteilt');
    } catch (error) {
      toast.error(error.message || 'Fehler beim Teilen');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Dokument teilen
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dokument
            </label>
            <p className="text-sm text-gray-600 truncate">{document?.title || document?.file_name}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email-Adresse
            </label>
            <Input
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Zugriffslevel
            </label>
            <Select value={accessLevel} onValueChange={setAccessLevel} disabled={loading}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="view">Nur Ansicht</SelectItem>
                <SelectItem value="download">Download</SelectItem>
                <SelectItem value="edit">Bearbeitung</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nachricht (optional)
            </label>
            <Textarea
              placeholder="Schreibe eine Nachricht..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
              rows="3"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Abbrechen
          </Button>
          <Button onClick={handleShare} disabled={loading} className="gap-2">
            <Send className="w-4 h-4" />
            {loading ? 'Wird geteilt...' : 'Teilen'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}