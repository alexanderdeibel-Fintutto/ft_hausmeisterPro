import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link2, Send, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function ClientAccessManager({ clientId, clientEmail, clientName }) {
  const [loading, setLoading] = useState(false);
  const [generatedLink, setGeneratedLink] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerateAccess = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('generateClientAccess', { clientId });
      
      setGeneratedLink(response.data.magicLink);
      toast.success('Zugangslink wurde generiert und per E-Mail versendet');
    } catch (error) {
      console.error('Error generating access:', error);
      toast.error('Fehler beim Generieren des Zugangslinks');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    toast.success('Link in Zwischenablage kopiert');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Link2 className="w-5 h-5" />
          Kundenportal-Zugang
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Erstellen Sie einen sicheren Zugangslink für <strong>{clientName}</strong>, 
          damit dieser seine Rechnungen im Kundenportal einsehen kann.
        </p>

        <Button 
          onClick={handleGenerateAccess}
          disabled={loading}
          className="w-full"
        >
          {loading ? (
            'Wird generiert...'
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              Zugangslink generieren & per E-Mail versenden
            </>
          )}
        </Button>

        {generatedLink && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Generierter Link:</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={generatedLink}
                readOnly
                className="flex-1 px-3 py-2 text-sm border rounded bg-gray-50"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopyLink}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-gray-500">
              Der Link ist 30 Tage gültig und wurde an {clientEmail} gesendet.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}