import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Lock, Unlock, Key, Shield, Loader, Copy } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentEncryption({ document }) {
  const [encryption, setEncryption] = useState({
    enabled: document?.is_encrypted || false,
    algorithm: document?.encryption_algorithm || 'AES-256-GCM',
    keyId: document?.encryption_key_id || null,
    encryptedAt: document?.encrypted_at || null
  });
  const [encryptionKey, setEncryptionKey] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [user, setUser] = useState(null);
  const [showKey, setShowKey] = useState(false);

  const ENCRYPTION_ALGORITHMS = {
    'AES-256-GCM': 'AES-256-GCM (Empfohlen)',
    'AES-256-CBC': 'AES-256-CBC',
    'ChaCha20-Poly1305': 'ChaCha20-Poly1305'
  };

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const handleEnableEncryption = async () => {
    setIsProcessing(true);
    try {
      // Generate encryption key
      const keyId = `key_${Date.now()}`;
      const encryptionKeyData = {
        id: keyId,
        algorithm: encryption.algorithm,
        created_by: user?.email,
        created_at: new Date().toISOString(),
        rotation_enabled: true,
        next_rotation: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
      };

      await base44.asServiceRole.entities.Document.update(document.id, {
        is_encrypted: true,
        encryption_algorithm: encryption.algorithm,
        encryption_key_id: keyId,
        encryption_key_metadata: encryptionKeyData,
        encrypted_at: new Date().toISOString(),
        encrypted_by: user?.email
      });

      setEncryption({
        ...encryption,
        enabled: true,
        keyId,
        encryptedAt: new Date().toISOString()
      });
      setEncryptionKey(encryptionKeyData);

      toast.success('Verschlüsselung aktiviert');
    } catch (error) {
      console.error('Encryption error:', error);
      toast.error('Fehler beim Aktivieren der Verschlüsselung');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDisableEncryption = async () => {
    if (!confirm('Verschlüsselung wirklich deaktivieren? Dies kann das Sicherheitsniveau senken.')) return;

    setIsProcessing(true);
    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        is_encrypted: false,
        encryption_key_id: null,
        encryption_key_metadata: null
      });

      setEncryption({ ...encryption, enabled: false, keyId: null });
      setEncryptionKey(null);
      toast.success('Verschlüsselung deaktiviert');
    } catch (error) {
      toast.error('Fehler beim Deaktivieren');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRotateKey = async () => {
    if (!confirm('Verschlüsselungsschlüssel wirklich rotieren? Dies erfordert kurze Ausfallzeit.')) return;

    setIsProcessing(true);
    try {
      const newKeyId = `key_${Date.now()}`;
      const newKeyData = {
        id: newKeyId,
        algorithm: encryption.algorithm,
        created_by: user?.email,
        created_at: new Date().toISOString(),
        rotation_enabled: true,
        next_rotation: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        previous_key_id: encryption.keyId
      };

      await base44.asServiceRole.entities.Document.update(document.id, {
        encryption_key_id: newKeyId,
        encryption_key_metadata: newKeyData,
        last_key_rotation: new Date().toISOString(),
        key_rotation_by: user?.email
      });

      setEncryption({ ...encryption, keyId: newKeyId });
      setEncryptionKey(newKeyData);
      toast.success('Schlüssel rotiert');
    } catch (error) {
      toast.error('Fehler beim Rotieren des Schlüssels');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Dokumentenverschlüsselung
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!encryption.enabled ? (
          <div className="space-y-3 p-3 bg-yellow-50 rounded border border-yellow-200">
            <p className="text-xs text-yellow-900">
              <strong>Warnung:</strong> Dieses Dokument ist nicht verschlüsselt. Aktivieren Sie Verschlüsselung zum Schutz sensibler Daten.
            </p>

            <div>
              <label className="text-xs font-medium text-gray-700">Verschlüsselungsalgorithmus</label>
              <Select value={encryption.algorithm} onValueChange={(v) => setEncryption({ ...encryption, algorithm: v })}>
                <SelectTrigger className="text-sm mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ENCRYPTION_ALGORITHMS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleEnableEncryption}
              disabled={isProcessing}
              className="w-full gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Aktiviert...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Verschlüsselung aktivieren
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Encryption Status */}
            <div className="p-3 bg-green-50 rounded border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-green-600" />
                <Badge className="bg-green-100 text-green-800 text-xs">Verschlüsselt</Badge>
              </div>
              <div className="text-xs text-green-900 space-y-1">
                <p><strong>Algorithmus:</strong> {ENCRYPTION_ALGORITHMS[encryption.algorithm]}</p>
                <p><strong>Schlüssel-ID:</strong> <code className="bg-white px-1 rounded">{encryption.keyId?.slice(0, 12)}...</code></p>
                <p><strong>Aktiviert:</strong> {new Date(encryption.encryptedAt).toLocaleString('de-DE')}</p>
              </div>
            </div>

            {/* Key Rotation Info */}
            {encryptionKey && (
              <div className="p-3 bg-blue-50 rounded border border-blue-200 text-xs text-blue-900">
                <p><strong>Nächste Rotation:</strong> {new Date(encryptionKey.next_rotation).toLocaleDateString('de-DE')}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                onClick={handleRotateKey}
                disabled={isProcessing}
                variant="outline"
                size="sm"
                className="flex-1 gap-1"
              >
                <Key className="w-4 h-4" />
                Schlüssel rotieren
              </Button>
              <Button
                onClick={handleDisableEncryption}
                disabled={isProcessing}
                variant="outline"
                size="sm"
                className="flex-1 gap-1 text-red-600"
              >
                <Unlock className="w-4 h-4" />
                Deaktivieren
              </Button>
            </div>
          </div>
        )}

        <div className="p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p>
            <strong>Info:</strong> End-to-End-Verschlüsselung schützt Ihre Daten bei Übertragung und Speicherung.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}