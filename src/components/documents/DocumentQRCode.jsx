import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QrCode, Download, Copy } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentQRCode({ document }) {
  const [showQR, setShowQR] = useState(false);

  const documentUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/document/${document?.id}`;

  const generateQRCode = () => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(documentUrl)}`;
  };

  const handleDownloadQR = () => {
    const link = document.createElement('a');
    link.href = generateQRCode();
    link.download = `qr-${document.id}.png`;
    link.click();
    toast.success('QR-Code heruntergeladen');
  };

  const handleCopyURL = () => {
    navigator.clipboard.writeText(documentUrl);
    toast.success('URL kopiert');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <QrCode className="w-4 h-4" />
          QR-Code & Sharing
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!showQR ? (
          <Button
            onClick={() => setShowQR(true)}
            className="w-full gap-2"
          >
            <QrCode className="w-4 h-4" />
            QR-Code anzeigen
          </Button>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-center p-3 bg-gray-50 rounded">
              <img
                src={generateQRCode()}
                alt="Document QR Code"
                className="w-40 h-40"
              />
            </div>

            <div className="space-y-2">
              <Button
                onClick={handleDownloadQR}
                variant="outline"
                className="w-full gap-2 text-xs"
              >
                <Download className="w-3 h-3" />
                Herunterladen
              </Button>
              <Button
                onClick={handleCopyURL}
                variant="outline"
                className="w-full gap-2 text-xs"
              >
                <Copy className="w-3 h-3" />
                URL kopieren
              </Button>
              <Button
                onClick={() => setShowQR(false)}
                variant="outline"
                className="w-full text-xs"
              >
                Schließen
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}