import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertTriangle, Download, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentGDPRCompliance({ document }) {
  const [gdprStatus, setGdprStatus] = useState(document?.gdpr_status || {
    hasConsent: false,
    dataCategory: 'general',
    retentionDays: 365,
    rightToBeForotten: true,
    dataPortability: true,
    consentDate: null,
    consentDocument: null
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const DATA_CATEGORIES = {
    general: 'Allgemeine Daten',
    personal: 'Personendaten (Nicht-sensibel)',
    sensitive: 'Sensible Personendaten',
    biometric: 'Biometrische Daten',
    health: 'Gesundheitsdaten'
  };

  const handleSaveGDPRStatus = async () => {
    setIsSaving(true);
    try {
      const user = await base44.auth.me();
      
      await base44.asServiceRole.entities.Document.update(document.id, {
        gdpr_status: {
          ...gdprStatus,
          updated_by: user?.email,
          updated_at: new Date().toISOString()
        }
      });

      setIsEditing(false);
      toast.success('GDPR-Status gespeichert');
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportDataPortability = async () => {
    try {
      const exportData = {
        document: {
          title: document.title,
          description: document.description,
          file_url: document.file_url,
          created_date: document.created_date,
          updated_date: document.updated_date,
          gdpr_status: gdprStatus
        },
        exported_at: new Date().toISOString()
      };

      const jsonString = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gdpr-export-${document.id}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('Daten exportiert');
    } catch (error) {
      toast.error('Fehler beim Export');
    }
  };

  const handleRightToBeForgotten = async () => {
    if (!confirm('Dokument und zugehörige Daten wirklich löschen? Dies kann nicht rückgängig gemacht werden.')) return;

    try {
      await base44.asServiceRole.entities.Document.delete(document.id);
      toast.success('Dokument und Daten gelöscht (Right to be forgotten)');
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  const isCompliant = gdprStatus.hasConsent && gdprStatus.retentionDays > 0;

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          🔐 GDPR-Compliance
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
              {isCompliant ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-red-600" />
              )}
              <Badge className={isCompliant ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                {isCompliant ? 'Konform' : 'Nicht konform'}
              </Badge>
            </div>

            <div className="text-xs text-gray-700 space-y-1">
              <p><strong>Datenkategorie:</strong> {DATA_CATEGORIES[gdprStatus.dataCategory]}</p>
              <p><strong>Aufbewahrungsdauer:</strong> {gdprStatus.retentionDays} Tage</p>
              <p><strong>Zustimmung vorhanden:</strong> {gdprStatus.hasConsent ? 'Ja' : 'Nein'}</p>
              {gdprStatus.consentDate && (
                <p><strong>Zustimmungsdatum:</strong> {new Date(gdprStatus.consentDate).toLocaleDateString('de-DE')}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={handleExportDataPortability}
                size="sm"
                variant="outline"
                className="gap-1 text-xs"
              >
                <Download className="w-3 h-3" />
                Exportieren
              </Button>
              <Button
                onClick={handleRightToBeForgotten}
                size="sm"
                variant="outline"
                className="gap-1 text-xs text-red-600"
              >
                <Trash2 className="w-3 h-3" />
                Löschen
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 p-3 bg-gray-50 rounded">
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={gdprStatus.hasConsent}
                onChange={(checked) => setGdprStatus({ ...gdprStatus, hasConsent: checked })}
              />
              <span className="text-xs font-medium text-gray-700">Benutzer-Zustimmung vorhanden</span>
            </label>

            <div>
              <label className="text-xs font-medium text-gray-700">Datenkategorie</label>
              <select
                value={gdprStatus.dataCategory}
                onChange={(e) => setGdprStatus({ ...gdprStatus, dataCategory: e.target.value })}
                className="w-full text-sm border rounded p-2 mt-1"
              >
                {Object.entries(DATA_CATEGORIES).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-700">Aufbewahrungsdauer (Tage)</label>
              <input
                type="number"
                value={gdprStatus.retentionDays}
                onChange={(e) => setGdprStatus({ ...gdprStatus, retentionDays: parseInt(e.target.value) })}
                className="w-full text-sm border rounded p-2 mt-1"
                min="1"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={gdprStatus.rightToBeForotten}
                onChange={(checked) => setGdprStatus({ ...gdprStatus, rightToBeForotten: checked })}
              />
              <span className="text-xs text-gray-700">Right to be forgotten aktivieren</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={gdprStatus.dataPortability}
                onChange={(checked) => setGdprStatus({ ...gdprStatus, dataPortability: checked })}
              />
              <span className="text-xs text-gray-700">Datenportabilität aktivieren</span>
            </label>

            <div className="flex gap-2">
              <Button onClick={handleSaveGDPRStatus} disabled={isSaving} className="flex-1">
                Speichern
              </Button>
              <Button onClick={() => setIsEditing(false)} variant="outline" className="flex-1">
                Abbrechen
              </Button>
            </div>
          </div>
        )}

        <div className="p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p><strong>GDPR-Info:</strong> Stellen Sie sicher, dass alle Anforderungen der Datenschutz-Grundverordnung erfüllt sind.</p>
        </div>
      </CardContent>
    </Card>
  );
}