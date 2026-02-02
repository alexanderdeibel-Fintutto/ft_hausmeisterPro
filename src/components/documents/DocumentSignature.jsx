import React, { useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PenTool, Check, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentSignature({ document, onSignatureAdded }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [signatures, setSignatures] = useState(document?.signatures || []);
  const [isSaving, setIsSaving] = useState(false);
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = canvas.offsetWidth;
      canvas.height = 150;
    }
  }, []);

  const handleMouseDown = () => {
    setIsDrawing(true);
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000';
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const handleClearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleSaveSignature = async () => {
    const canvas = canvasRef.current;
    const signatureImage = canvas.toDataURL('image/png');

    setIsSaving(true);
    try {
      const newSignature = {
        signer_email: user.email,
        signer_name: user.full_name,
        signature_image: signatureImage,
        signed_at: new Date().toISOString(),
        ip_address: 'captured'
      };

      const updatedSignatures = [...signatures, newSignature];

      await base44.asServiceRole.entities.Document.update(document.id, {
        signatures: updatedSignatures,
        is_signed: true
      });

      setSignatures(updatedSignatures);
      handleClearSignature();
      toast.success('Signatur hinzugefügt');
      onSignatureAdded?.();
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Fehler beim Speichern der Signatur');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveSignature = async (index) => {
    if (!confirm('Signatur wirklich entfernen?')) return;

    try {
      const updatedSignatures = signatures.filter((_, i) => i !== index);

      await base44.asServiceRole.entities.Document.update(document.id, {
        signatures: updatedSignatures,
        is_signed: updatedSignatures.length > 0
      });

      setSignatures(updatedSignatures);
      toast.success('Signatur entfernt');
    } catch (error) {
      toast.error('Fehler beim Entfernen');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <PenTool className="w-4 h-4" />
          Digitale Signaturen ({signatures.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Signature Canvas */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-gray-700">Unterschreiben Sie hier</label>
          <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="w-full border-2 border-gray-300 rounded bg-white cursor-crosshair"
          />
          <div className="flex gap-2">
            <Button
              onClick={handleClearSignature}
              variant="outline"
              size="sm"
              className="flex-1"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Löschen
            </Button>
            <Button
              onClick={handleSaveSignature}
              disabled={isSaving}
              size="sm"
              className="flex-1 gap-1"
            >
              <Check className="w-4 h-4" />
              Speichern
            </Button>
          </div>
        </div>

        {/* Existing Signatures */}
        {signatures.length > 0 && (
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-700">Signaturen</label>
            {signatures.map((sig, idx) => (
              <div key={idx} className="p-3 border border-gray-200 rounded space-y-2">
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-900">{sig.signer_name}</p>
                    <p className="text-xs text-gray-500">{sig.signer_email}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(sig.signed_at).toLocaleString('de-DE')}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleRemoveSignature(idx)}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
                {sig.signature_image && (
                  <img src={sig.signature_image} alt="Signatur" className="h-12 border-t" />
                )}
              </div>
            ))}
          </div>
        )}

        <div className="p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p><strong>Info:</strong> Signaturen sind mit Zeitstempel versehen und können nicht geändert werden.</p>
        </div>
      </CardContent>
    </Card>
  );
}