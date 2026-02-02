import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const EXPIRY_OPTIONS = [
  { value: '1h', label: '1 Stunde', minutes: 60 },
  { value: '24h', label: '1 Tag', minutes: 1440 },
  { value: '7d', label: '7 Tage', minutes: 10080 },
  { value: '30d', label: '30 Tage', minutes: 43200 },
  { value: '90d', label: '90 Tage', minutes: 129600 },
  { value: 'never', label: 'Nie', minutes: null }
];

export default function ExpiryPolicies({ share, onExpirySet }) {
  const [expiryOption, setExpiryOption] = useState(getExpiryOption(share?.expires_at));
  const [isSaving, setIsSaving] = useState(false);

  function getExpiryOption(expiresAt) {
    if (!expiresAt) return 'never';
    
    const expiryDate = new Date(expiresAt);
    const now = new Date();
    const diffMinutes = (expiryDate - now) / (1000 * 60);

    if (diffMinutes <= 60 && diffMinutes > 0) return '1h';
    if (diffMinutes <= 1440 && diffMinutes > 60) return '24h';
    if (diffMinutes <= 10080 && diffMinutes > 1440) return '7d';
    if (diffMinutes <= 43200 && diffMinutes > 10080) return '30d';
    if (diffMinutes <= 129600 && diffMinutes > 43200) return '90d';
    
    return 'never';
  }

  const handleSetExpiry = async () => {
    if (!share) return;

    setIsSaving(true);
    try {
      const option = EXPIRY_OPTIONS.find(o => o.value === expiryOption);
      let expiresAt = null;

      if (option && option.minutes) {
        expiresAt = new Date(Date.now() + option.minutes * 60 * 1000).toISOString();
      }

      await base44.asServiceRole.entities.DocumentShare.update(share.id, {
        expires_at: expiresAt
      });

      await base44.asServiceRole.entities.AuditLog.create({
        user_email: share.shared_by,
        action: 'update',
        entity_type: 'DocumentShare',
        entity_id: share.id,
        source_app: share.source_app,
        new_values: { expires_at: expiresAt }
      });

      toast.success(`Ablauf gesetzt: ${option.label}`);
      onExpirySet?.();
    } catch (error) {
      console.error('Set expiry error:', error);
      toast.error('Fehler beim Setzen des Ablaufs');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Ablaufrichtlinien
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {share?.expires_at && (
          <div className="p-3 bg-yellow-50 rounded flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-yellow-800">
              <p className="font-medium">Ablauf: {new Date(share.expires_at).toLocaleString('de-DE')}</p>
              <p className="text-yellow-700 mt-1">
                Verbleibend: {Math.ceil((new Date(share.expires_at) - new Date()) / (1000 * 60))} Minuten
              </p>
            </div>
          </div>
        )}

        <Select value={expiryOption} onValueChange={setExpiryOption}>
          <SelectTrigger className="text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EXPIRY_OPTIONS.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          onClick={handleSetExpiry}
          disabled={isSaving}
          className="w-full"
        >
          {isSaving ? 'Setzt...' : 'Ablauf anwenden'}
        </Button>

        <div className="p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p>Nach Ablauf wird die Freigabe automatisch widerrufen und das Dokument ist nicht mehr zugänglich.</p>
        </div>
      </CardContent>
    </Card>
  );
}