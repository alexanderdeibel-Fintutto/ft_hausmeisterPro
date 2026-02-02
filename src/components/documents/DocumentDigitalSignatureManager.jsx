import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PenTool, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentDigitalSignatureManager({ document }) {
  const [signatures, setSignatures] = useState([
    {
      id: 1,
      signer: 'Max Müller',
      email: 'max@example.com',
      date: '2026-01-25',
      status: 'signed',
      method: 'PKI'
    },
    {
      id: 2,
      signer: 'Anna Schmidt',
      email: 'anna@example.com',
      date: null,
      status: 'pending',
      method: 'Email'
    }
  ]);

  const handleRequestSignature = () => {
    toast.success('Signaturanforderung versendet');
  };

  const handleVerifySignatures = async () => {
    toast.success('Signaturen verifiziert');
  };

  const signedCount = signatures.filter(s => s.status === 'signed').length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <PenTool className="w-4 h-4" />
          Digitale Signaturen
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Progress */}
        <div className="p-3 bg-blue-50 rounded text-center">
          <p className="text-2xl font-bold text-blue-700">{signedCount}/{signatures.length}</p>
          <p className="text-xs text-gray-600 mt-1">Unterzeichnet</p>
        </div>

        {/* Signatures List */}
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {signatures.map(sig => (
            <div key={sig.id} className="p-2 border border-gray-200 rounded text-xs">
              <div className="flex items-start justify-between mb-1">
                <p className="font-medium text-gray-900">{sig.signer}</p>
                {sig.status === 'signed' ? (
                  <Badge className="bg-green-100 text-green-800 gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Signiert
                  </Badge>
                ) : (
                  <Badge className="bg-yellow-100 text-yellow-800 gap-1">
                    <Clock className="w-3 h-3" />
                    Ausstehend
                  </Badge>
                )}
              </div>
              <p className="text-gray-600">{sig.email}</p>
              {sig.date && <p className="text-gray-500 text-xs">{sig.date}</p>}
              <Badge variant="outline" className="text-xs mt-1">{sig.method}</Badge>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            onClick={handleRequestSignature}
            variant="outline"
            className="flex-1 gap-1 text-xs"
          >
            <PenTool className="w-3 h-3" />
            Anfordern
          </Button>
          <Button
            onClick={handleVerifySignatures}
            variant="outline"
            className="flex-1 gap-1 text-xs"
          >
            <CheckCircle className="w-3 h-3" />
            Verifizieren
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}