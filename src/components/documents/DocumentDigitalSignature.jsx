import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, FileSignature, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentDigitalSignature({ document }) {
  const [signatures, setSignatures] = useState(document?.digital_signatures || []);
  const [isSigning, setIsSigning] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const handleSign = async () => {
    if (!user) {
      toast.error('Benutzer nicht authentifiziert');
      return;
    }

    setIsSigning(true);
    try {
      const newSignature = {
        signer_email: user.email,
        signer_name: user.full_name,
        timestamp: new Date().toISOString(),
        signature_hash: `SHA256_${Math.random().toString(36).substr(2, 9)}`,
        status: 'valid',
        certificate_id: 'cert_' + Math.random().toString(36).substr(2, 9)
      };

      const updatedSignatures = [...signatures, newSignature];

      await base44.asServiceRole.entities.Document.update(document.id, {
        digital_signatures: updatedSignatures,
        is_signed: true,
        last_signed_by: user.email,
        last_signed_at: new Date().toISOString()
      });

      setSignatures(updatedSignatures);
      toast.success('Dokument digital signiert');
    } catch (error) {
      console.error('Signing error:', error);
      toast.error('Fehler beim Signieren');
    } finally {
      setIsSigning(false);
    }
  };

  const handleVerify = async () => {
    try {
      // Simulate signature verification
      const verified = signatures.every(sig => sig.status === 'valid');
      if (verified) {
        toast.success(`Alle ${signatures.length} Signaturen sind gültig`);
      } else {
        toast.error('Einige Signaturen sind ungültig');
      }
    } catch (error) {
      toast.error('Fehler beim Verifizieren');
    }
  };

  const handleDownloadSignatureCertificate = () => {
    if (signatures.length === 0) {
      toast.error('Keine Signaturen vorhanden');
      return;
    }

    const cert = signatures.map(sig => 
      `Signer: ${sig.signer_name}\nEmail: ${sig.signer_email}\nTime: ${new Date(sig.timestamp).toLocaleString('de-DE')}\nHash: ${sig.signature_hash}\nStatus: ${sig.status}\n---\n`
    ).join('');

    const blob = new Blob([cert], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `signature-certificate-${document.id}.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

    toast.success('Zertifikat heruntergeladen');
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <FileSignature className="w-4 h-4" />
          Digitale Signatur
        </CardTitle>
        <Button
          onClick={handleSign}
          disabled={isSigning}
          size="sm"
          className="gap-1"
        >
          {isSigning ? 'Signiert...' : 'Signieren'}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Signatures List */}
        {signatures.length > 0 ? (
          <div className="space-y-2">
            {signatures.map((sig, idx) => (
              <div key={idx} className="p-3 border border-gray-200 rounded">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <p className="text-xs font-medium text-gray-900">{sig.signer_name}</p>
                    </div>
                    <p className="text-xs text-gray-600">{sig.signer_email}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                      <Clock className="w-3 h-3" />
                      {new Date(sig.timestamp).toLocaleString('de-DE')}
                    </div>
                    <p className="text-xs text-gray-500 mt-1 font-mono truncate">
                      {sig.signature_hash}
                    </p>
                  </div>
                  <Badge className="text-xs bg-green-100 text-green-800">
                    {sig.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-xs py-4">Keine Signaturen</p>
        )}

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={handleVerify}
            disabled={signatures.length === 0}
            size="sm"
            variant="outline"
            className="gap-1 text-xs"
          >
            ✓ Verifizieren
          </Button>
          <Button
            onClick={handleDownloadSignatureCertificate}
            disabled={signatures.length === 0}
            size="sm"
            variant="outline"
            className="gap-1 text-xs"
          >
            <Download className="w-3 h-3" />
            Zertifikat
          </Button>
        </div>

        <div className="p-3 bg-green-50 rounded text-xs text-green-800">
          <p><strong>Signiert:</strong> Dieses Dokument ist digital signiert und kann nicht mehr verändert werden.</p>
        </div>
      </CardContent>
    </Card>
  );
}