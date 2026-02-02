import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Shield, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentSensitivityLabeling({ document }) {
  const [sensitivity, setSensitivity] = useState(document?.sensitivity_label || {
    level: 'internal',
    classification: 'general',
    reason: '',
    restrictedTo: [],
    expiresAt: null
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [user, setUser] = useState(null);

  const SENSITIVITY_LEVELS = {
    public: { label: 'Öffentlich', color: 'bg-green-100 text-green-800', icon: '🌐' },
    internal: { label: 'Intern', color: 'bg-blue-100 text-blue-800', icon: '🏢' },
    confidential: { label: 'Vertraulich', color: 'bg-orange-100 text-orange-800', icon: '🔒' },
    restricted: { label: 'Eingeschränkt', color: 'bg-red-100 text-red-800', icon: '🚫' }
  };

  const CLASSIFICATIONS = {
    general: 'Allgemein',
    financial: 'Finanzdaten',
    personal: 'Personendaten',
    legal: 'Rechtlich',
    medical: 'Medizinisch',
    intellectual_property: 'Geistiges Eigentum'
  };

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const handleSaveSensitivity = async () => {
    setIsSaving(true);
    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        sensitivity_label: {
          ...sensitivity,
          updated_by: user?.email,
          updated_at: new Date().toISOString()
        }
      });

      setIsEditing(false);
      toast.success('Sensibilitätseinstufung gespeichert');
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setIsSaving(false);
    }
  };

  const currentLevel = SENSITIVITY_LEVELS[sensitivity.level];

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <Shield className="w-4 h-4" />
          Dateneinstufung
        </CardTitle>
        {!isEditing && (
          <Button
            onClick={() => setIsEditing(true)}
            size="sm"
            variant="outline"
          >
            Bearbeiten
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {!isEditing ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{currentLevel.icon}</span>
              <Badge className={`text-xs ${currentLevel.color}`}>
                {currentLevel.label}
              </Badge>
            </div>

            <div className="space-y-2 text-xs text-gray-700">
              <p><strong>Klassifikation:</strong> {CLASSIFICATIONS[sensitivity.classification]}</p>
              {sensitivity.reason && <p><strong>Grund:</strong> {sensitivity.reason}</p>}
              {sensitivity.restrictedTo?.length > 0 && (
                <p><strong>Eingeschränkt auf:</strong> {sensitivity.restrictedTo.join(', ')}</p>
              )}
              {sensitivity.expiresAt && (
                <p><strong>Gültig bis:</strong> {new Date(sensitivity.expiresAt).toLocaleDateString('de-DE')}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3 p-3 bg-gray-50 rounded">
            {/* Sensitivity Level */}
            <div>
              <label className="text-xs font-medium text-gray-700">Sensibilitätsstufe</label>
              <Select value={sensitivity.level} onValueChange={(v) => setSensitivity({ ...sensitivity, level: v })}>
                <SelectTrigger className="text-sm mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SENSITIVITY_LEVELS).map(([key, val]) => (
                    <SelectItem key={key} value={key}>{val.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Classification */}
            <div>
              <label className="text-xs font-medium text-gray-700">Klassifikation</label>
              <Select value={sensitivity.classification} onValueChange={(v) => setSensitivity({ ...sensitivity, classification: v })}>
                <SelectTrigger className="text-sm mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CLASSIFICATIONS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Reason */}
            <div>
              <label className="text-xs font-medium text-gray-700">Grund (optional)</label>
              <Textarea
                placeholder="Warum wird dieses Einstufung verwendet?"
                value={sensitivity.reason}
                onChange={(e) => setSensitivity({ ...sensitivity, reason: e.target.value })}
                className="text-sm mt-1"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                onClick={handleSaveSensitivity}
                disabled={isSaving}
                className="flex-1 gap-1"
              >
                <Save className="w-4 h-4" />
                Speichern
              </Button>
              <Button
                onClick={() => setIsEditing(false)}
                variant="outline"
                className="flex-1"
              >
                Abbrechen
              </Button>
            </div>
          </div>
        )}

        {sensitivity.level === 'restricted' && (
          <div className="p-3 bg-red-50 rounded text-xs text-red-800 flex gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p><strong>Warnung:</strong> Dieses Dokument ist stark eingeschränkt. Zugriff erfordert Genehmigung.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}