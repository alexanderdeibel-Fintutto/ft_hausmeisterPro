import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Eye, Droplet, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentWatermark({ document }) {
  const [watermark, setWatermark] = useState(document?.watermark || { text: '', opacity: 0.3, rotation: 45 });
  const [isEnabled, setIsEnabled] = useState(document?.enable_watermark || false);
  const [isSaving, setIsSaving] = useState(false);
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const handleAddWatermark = async () => {
    if (!watermark.text.trim()) {
      toast.error('Wasserzeichen-Text erforderlich');
      return;
    }

    setIsSaving(true);
    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        watermark: {
          text: watermark.text,
          opacity: parseFloat(watermark.opacity),
          rotation: parseInt(watermark.rotation),
          added_by: user?.email,
          added_at: new Date().toISOString()
        },
        enable_watermark: true
      });

      setIsEnabled(true);
      toast.success('Wasserzeichen hinzugefügt');
    } catch (error) {
      console.error('Add error:', error);
      toast.error('Fehler beim Hinzufügen');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveWatermark = async () => {
    if (!confirm('Wasserzeichen wirklich entfernen?')) return;

    setIsSaving(true);
    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        enable_watermark: false,
        watermark: null
      });

      setIsEnabled(false);
      setWatermark({ text: '', opacity: 0.3, rotation: 45 });
      toast.success('Wasserzeichen entfernt');
    } catch (error) {
      toast.error('Fehler beim Entfernen');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Droplet className="w-4 h-4" />
          Wasserzeichen
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isEnabled ? (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-700">Text</label>
              <Input
                placeholder="z.B. VERTRAULICH, ENTWURF"
                value={watermark.text}
                onChange={(e) => setWatermark({ ...watermark, text: e.target.value })}
                className="text-sm mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium text-gray-700">Transparenz</label>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.1"
                  value={watermark.opacity}
                  onChange={(e) => setWatermark({ ...watermark, opacity: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-gray-200 rounded mt-1"
                />
                <span className="text-xs text-gray-600">{Math.round(watermark.opacity * 100)}%</span>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700">Rotation</label>
                <Select value={watermark.rotation.toString()} onValueChange={(v) => setWatermark({ ...watermark, rotation: parseInt(v) })}>
                  <SelectTrigger className="text-sm mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">0°</SelectItem>
                    <SelectItem value="15">15°</SelectItem>
                    <SelectItem value="30">30°</SelectItem>
                    <SelectItem value="45">45°</SelectItem>
                    <SelectItem value="60">60°</SelectItem>
                    <SelectItem value="90">90°</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Preview */}
            <div className="border border-gray-200 rounded p-4 bg-gray-50 h-24 flex items-center justify-center overflow-hidden">
              <div
                style={{
                  transform: `rotate(${watermark.rotation}deg)`,
                  opacity: watermark.opacity,
                  fontSize: '32px',
                  fontWeight: 'bold',
                  color: '#999',
                  whiteSpace: 'nowrap'
                }}
              >
                {watermark.text || 'Vorschau'}
              </div>
            </div>

            <Button
              onClick={handleAddWatermark}
              disabled={isSaving || !watermark.text.trim()}
              className="w-full gap-2"
            >
              <Droplet className="w-4 h-4" />
              Anwenden
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="p-3 bg-green-50 rounded border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-green-100 text-green-800 text-xs">✓ Aktiv</Badge>
                <span className="text-xs text-green-900 font-medium">{watermark.text}</span>
              </div>
              <div className="text-xs text-green-700 space-y-1">
                <p>Transparenz: {Math.round(watermark.opacity * 100)}%</p>
                <p>Rotation: {watermark.rotation}°</p>
                {watermark.added_by && (
                  <p>Hinzugefügt von: {watermark.added_by}</p>
                )}
              </div>
            </div>

            <Button
              onClick={handleRemoveWatermark}
              disabled={isSaving}
              variant="outline"
              className="w-full text-red-600 gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Entfernen
            </Button>
          </div>
        )}

        <div className="p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p><strong>Info:</strong> Wasserzeichen werden auf alle Drucke und Vorschauer angewendet.</p>
        </div>
      </CardContent>
    </Card>
  );
}