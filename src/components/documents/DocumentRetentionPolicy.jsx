import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentRetentionPolicy({ document }) {
  const [policy, setPolicy] = useState(document?.retention_policy || {
    retentionDays: 365,
    autoDelete: false,
    archiveBeforeDelete: true,
    status: 'active'
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const calculateExpiryDate = () => {
    const createdDate = new Date(document?.created_date);
    const expiryDate = new Date(createdDate);
    expiryDate.setDate(expiryDate.getDate() + policy.retentionDays);
    return expiryDate;
  };

  const getDaysRemaining = () => {
    const expiryDate = calculateExpiryDate();
    const today = new Date();
    const daysRemaining = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
    return daysRemaining;
  };

  const handleSavePolicy = async () => {
    setIsSaving(true);
    try {
      const user = await base44.auth.me();
      
      await base44.asServiceRole.entities.Document.update(document.id, {
        retention_policy: {
          ...policy,
          updated_by: user?.email,
          updated_at: new Date().toISOString()
        }
      });

      setIsEditing(false);
      toast.success('Aufbewahrungsrichtlinie gespeichert');
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Fehler beim Speichern');
    } finally {
      setIsSaving(false);
    }
  };

  const expiryDate = calculateExpiryDate();
  const daysRemaining = getDaysRemaining();
  const statusColor = daysRemaining < 30 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800';

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Aufbewahrungsrichtlinie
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
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-600">Aufbewahrung</p>
                <p className="text-xs font-bold text-gray-900 mt-1">{policy.retentionDays} Tage</p>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-600">Ablauf</p>
                <p className="text-xs font-bold text-gray-900 mt-1">{expiryDate.toLocaleDateString('de-DE')}</p>
              </div>
            </div>

            <div className={`p-3 rounded ${statusColor}`}>
              <div className="flex items-center gap-2 mb-1">
                {daysRemaining < 30 ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : (
                  <CheckCircle className="w-4 h-4" />
                )}
                <p className="text-xs font-bold">
                  {daysRemaining} Tage verbleibend
                </p>
              </div>
            </div>

            <div className="space-y-1 text-xs text-gray-700">
              <p><strong>Auto-Löschen:</strong> {policy.autoDelete ? 'Aktiviert' : 'Deaktiviert'}</p>
              <p><strong>Archivieren vor Löschen:</strong> {policy.archiveBeforeDelete ? 'Ja' : 'Nein'}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 p-3 bg-gray-50 rounded">
            <div>
              <label className="text-xs font-medium text-gray-700">Aufbewahrungsdauer (Tage)</label>
              <input
                type="number"
                value={policy.retentionDays}
                onChange={(e) => setPolicy({ ...policy, retentionDays: parseInt(e.target.value) })}
                className="w-full text-sm border rounded p-2 mt-1"
                min="1"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={policy.autoDelete}
                onChange={(e) => setPolicy({ ...policy, autoDelete: e.target.checked })}
              />
              <span className="text-xs text-gray-700">Automatisch löschen bei Ablauf</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={policy.archiveBeforeDelete}
                onChange={(e) => setPolicy({ ...policy, archiveBeforeDelete: e.target.checked })}
              />
              <span className="text-xs text-gray-700">Vor Löschen archivieren</span>
            </label>

            <div className="flex gap-2">
              <Button onClick={handleSavePolicy} disabled={isSaving} className="flex-1">
                Speichern
              </Button>
              <Button onClick={() => setIsEditing(false)} variant="outline" className="flex-1">
                Abbrechen
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}