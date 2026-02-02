import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Lock, Key, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

export default function EncryptionSettings({ document, onEncryptionToggled }) {
  const [isEncrypted, setIsEncrypted] = useState(document?.is_encrypted || false);
  const [confidentialMode, setConfidentialMode] = useState(document?.confidential_mode || false);
  const [enableWatermark, setEnableWatermark] = useState(document?.enable_watermark || false);
  const [disablePrint, setDisablePrint] = useState(document?.disable_print || false);
  const [disableDownload, setDisableDownload] = useState(document?.disable_download || false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        is_encrypted: isEncrypted,
        confidential_mode: confidentialMode,
        enable_watermark: enableWatermark,
        disable_print: disablePrint,
        disable_download: disableDownload
      });

      await base44.asServiceRole.entities.AuditLog.create({
        user_email: (await base44.auth.me()).email,
        action: 'update',
        entity_type: 'Document',
        entity_id: document.id,
        source_app: 'core',
        new_values: {
          is_encrypted: isEncrypted,
          confidential_mode: confidentialMode,
          enable_watermark: enableWatermark
        }
      });

      toast.success('Verschlüsselungseinstellungen gespeichert');
      onEncryptionToggled?.();
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Verschlüsselung & Schutz
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Encryption Status */}
        <div className="p-3 bg-blue-50 rounded">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">End-to-End Verschlüsselung</span>
            <Badge className={isEncrypted ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
              {isEncrypted ? 'Aktiv' : 'Inaktiv'}
            </Badge>
          </div>
        </div>

        {/* Encryption Toggle */}
        <label className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded cursor-pointer border">
          <Checkbox
            checked={isEncrypted}
            onChange={(e) => setIsEncrypted(e.target.checked)}
          />
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900">Dokument verschlüsseln</p>
            <p className="text-xs text-gray-500">AES-256 Verschlüsselung aktivieren</p>
          </div>
          <Key className="w-4 h-4 text-gray-400" />
        </label>

        {/* Confidential Mode */}
        <label className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded cursor-pointer border">
          <Checkbox
            checked={confidentialMode}
            onChange={(e) => setConfidentialMode(e.target.checked)}
          />
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900">Vertraulicher Modus</p>
            <p className="text-xs text-gray-500">Blockiert Screenshots & Kopieren</p>
          </div>
          <EyeOff className="w-4 h-4 text-gray-400" />
        </label>

        {/* Watermark */}
        <label className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded cursor-pointer border">
          <Checkbox
            checked={enableWatermark}
            onChange={(e) => setEnableWatermark(e.target.checked)}
          />
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900">Wasserzeichen</p>
            <p className="text-xs text-gray-500">Zeigt Benutzername & Datum</p>
          </div>
        </label>

        {/* Restrictions */}
        <div className="space-y-2 p-3 bg-gray-50 rounded border">
          <p className="text-sm font-medium text-gray-700">Beschränkungen</p>
          
          <label className="flex items-center gap-3 cursor-pointer">
            <Checkbox
              checked={disablePrint}
              onChange={(e) => setDisablePrint(e.target.checked)}
            />
            <span className="text-xs text-gray-700">Drucken deaktivieren</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <Checkbox
              checked={disableDownload}
              onChange={(e) => setDisableDownload(e.target.checked)}
            />
            <span className="text-xs text-gray-700">Download deaktivieren</span>
          </label>
        </div>

        <Button
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="w-full"
        >
          {isSaving ? 'Speichert...' : 'Speichern'}
        </Button>
      </CardContent>
    </Card>
  );
}