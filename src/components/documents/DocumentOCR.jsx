import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { FileText, Loader, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentOCR({ document }) {
  const [extractedText, setExtractedText] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleExtractText = async () => {
    if (!document?.file_url) {
      toast.error('Dokumentdatei erforderlich');
      return;
    }

    setIsProcessing(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Extrahiere den gesamten Text aus diesem Dokument. Behalte die Struktur und Formatierung bei.`,
        file_urls: [document.file_url]
      });

      setExtractedText(result);

      // Optionally save to document metadata
      await base44.asServiceRole.entities.Document.update(document.id, {
        extracted_text: result,
        is_ocr_processed: true
      });

      toast.success('Text erfolgreich extrahiert');
    } catch (error) {
      console.error('OCR error:', error);
      toast.error('Fehler bei der Textextraktion');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Textextraktion (OCR)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!extractedText ? (
          <Button
            onClick={handleExtractText}
            disabled={isProcessing}
            className="w-full gap-2"
          >
            {isProcessing ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Extrahiert Text...
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                Text extrahieren
              </>
            )}
          </Button>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 text-green-800 text-xs">Erfolgreich extrahiert</Badge>
              <span className="text-xs text-gray-600">{extractedText.length} Zeichen</span>
            </div>

            <Textarea
              value={extractedText}
              readOnly
              className="text-sm min-h-48 font-mono text-xs"
            />

            <Button
              onClick={handleCopyText}
              variant="outline"
              className="w-full gap-2"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Kopiert
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  In Zwischenablage kopieren
                </>
              )}
            </Button>

            <Button
              onClick={() => setExtractedText(null)}
              variant="outline"
              className="w-full"
            >
              Zurücksetzen
            </Button>
          </>
        )}

        <div className="p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p>
            <strong>Hinweis:</strong> Die Textextraktion nutzt AI-basierte Technologie für höchste Genauigkeit.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}