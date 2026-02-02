/**
 * Batch Invite Dialog - Mehrere Personen gleichzeitig einladen
 */

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAccess } from '../hooks/useAccess';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Upload, AlertCircle, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function BatchInviteDialog({ children }) {
  const { org } = useAccess();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [emailList, setEmailList] = useState('');
  const [results, setResults] = useState(null);

  const batchInviteMutation = useMutation({
    mutationFn: async (emails) => {
      const validEmails = emails
        .split('\n')
        .map(e => e.trim())
        .filter(e => e && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));

      const results = {
        total: validEmails.length,
        success: 0,
        failed: []
      };

      for (const email of validEmails) {
        try {
          await base44.functions.invoke('inviteTeamMember', {
            email,
            orgId: org.id
          });
          results.success++;
        } catch (err) {
          results.failed.push({ email, error: err.message });
        }
      }

      return results;
    },
    onSuccess: (results) => {
      setResults(results);
      toast.success(
        `${results.success} von ${results.total} Einladungen versendet`
      );
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  const handleSendBatch = () => {
    if (!emailList.trim()) {
      toast.error('Bitte E-Mail-Adressen eingeben');
      return;
    }
    batchInviteMutation.mutate(emailList);
  };

  const handleReset = () => {
    setEmailList('');
    setResults(null);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Mehrere Personen einladen
          </DialogTitle>
        </DialogHeader>

        {!results ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium block mb-2">
                E-Mail-Adressen (eine pro Zeile)
              </label>
              <Textarea
                placeholder="max@example.com&#10;anna@example.com&#10;bob@example.com"
                value={emailList}
                onChange={(e) => setEmailList(e.target.value)}
                className="h-32 font-mono text-sm"
              />
            </div>

            <div className="bg-blue-50 rounded-lg p-3 flex gap-2">
              <AlertCircle className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-blue-800">
                Geben Sie E-Mail-Adressen ein, eine pro Zeile. Sie erhalten
                automatisch eine Einladung.
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleSendBatch}
                disabled={!emailList.trim() || batchInviteMutation.isPending}
                className="flex-1"
              >
                {batchInviteMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Wird gesendet...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Einladungen senden
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Abbrechen
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-semibold text-green-900">
                    {results.success} erfolgreiche Einladungen
                  </p>
                  <p className="text-sm text-green-700">
                    von {results.total} gesamt
                  </p>
                </div>
              </div>

              {results.failed.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-900">
                    Fehler ({results.failed.length}):
                  </p>
                  {results.failed.map((item, idx) => (
                    <div
                      key={idx}
                      className="text-xs bg-red-50 p-2 rounded border border-red-200 text-red-800"
                    >
                      <p className="font-mono">{item.email}</p>
                      <p className="text-red-700">{item.error}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button onClick={handleReset} className="w-full">
              Fertig
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}