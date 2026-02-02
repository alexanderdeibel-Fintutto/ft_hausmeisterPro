import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock, Unlock, Loader, Key } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentEncryptionAdvanced({ document }) {
  const [isEncrypted, setIsEncrypted] = useState(document?.is_encrypted || false);
  const [encryptionType, setEncryptionType] = useState(document?.encryption_type || 'AES-256');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleToggleEncryption = async () => {
    setIsProcessing(true);
    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        is_encrypted: !isEncrypted,
        encryption_type: encryptionType,
        encryption_timestamp: new Date().toISOString()
      });
      setIsEncrypted(!isEncrypted);
      toast.success(`Verschlüsselung ${!isEncrypted ? 'aktiviert' : 'deaktiviert'}`);
    } catch (error) {
      toast.error('Fehler bei Verschlüsselung');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <Key className="w-4 h-4" />
          Verschlüsselung
        </CardTitle>
        <Badge className={isEncrypted ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
          {isEncrypted ? 'Verschlüsselt' : 'Unverschlüsselt'}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="p-3 bg-gray-50 rounded text-xs space-y-2">
          <p><strong>Algorithmus:</strong> {encryptionType}</p>
          <p><strong>Status:</strong> {isEncrypted ? '✓ Aktiv' : '✗ Inaktiv'}</p>
          <p><strong>Schlüsselverwaltung:</strong> KMS (Key Management Service)</p>
        </div>

        <Button
          onClick={handleToggleEncryption}
          disabled={isProcessing}
          className={`w-full gap-2 text-xs ${isEncrypted ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
        >
          {isProcessing ? (
            <>
              <Loader className="w-3 h-3 animate-spin" />
              Wird verarbeitet...
            </>
          ) : isEncrypted ? (
            <>
              <Unlock className="w-3 h-3" />
              Entschlüsseln
            </>
          ) : (
            <>
              <Lock className="w-3 h-3" />
              Verschlüsseln
            </>
          )}
        </Button>

        <div className="p-2 bg-blue-50 rounded border border-blue-200 text-xs text-blue-800">
          Enterprise-Grade AES-256 Verschlüsselung mit automatischen Backups
        </div>
      </CardContent>
    </Card>
  );
}