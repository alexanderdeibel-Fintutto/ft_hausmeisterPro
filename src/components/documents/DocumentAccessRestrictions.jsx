import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Lock, Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAccessRestrictions({ document }) {
  const [restrictions, setRestrictions] = useState(document?.access_restrictions || []);
  const [showCreate, setShowCreate] = useState(false);
  const [newRestriction, setNewRestriction] = useState({
    type: 'ip_whitelist',
    value: '',
    active: true
  });
  const [isSaving, setIsSaving] = useState(false);

  const RESTRICTION_TYPES = {
    ip_whitelist: 'IP-Whitelist',
    ip_blacklist: 'IP-Blacklist',
    geolocation: 'Geolocation',
    time_window: 'Zeitfenster',
    device_type: 'Gerätetyp',
    authentication: 'Authentifizierung'
  };

  const handleAddRestriction = async () => {
    if (!newRestriction.value.trim()) {
      toast.error('Wert erforderlich');
      return;
    }

    setIsSaving(true);
    try {
      const restriction = {
        type: newRestriction.type,
        value: newRestriction.value,
        active: newRestriction.active,
        created_at: new Date().toISOString()
      };

      const updatedRestrictions = [...restrictions, restriction];

      await base44.asServiceRole.entities.Document.update(document.id, {
        access_restrictions: updatedRestrictions
      });

      setRestrictions(updatedRestrictions);
      setNewRestriction({ type: 'ip_whitelist', value: '', active: true });
      setShowCreate(false);
      toast.success('Zugriffsbeschränkung hinzugefügt');
    } catch (error) {
      console.error('Add error:', error);
      toast.error('Fehler beim Hinzufügen');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveRestriction = async (index) => {
    try {
      const updatedRestrictions = restrictions.filter((_, i) => i !== index);

      await base44.asServiceRole.entities.Document.update(document.id, {
        access_restrictions: updatedRestrictions
      });

      setRestrictions(updatedRestrictions);
      toast.success('Zugriffsbeschränkung entfernt');
    } catch (error) {
      toast.error('Fehler beim Entfernen');
    }
  };

  const handleToggleRestriction = async (index) => {
    try {
      const updatedRestrictions = [...restrictions];
      updatedRestrictions[index].active = !updatedRestrictions[index].active;

      await base44.asServiceRole.entities.Document.update(document.id, {
        access_restrictions: updatedRestrictions
      });

      setRestrictions(updatedRestrictions);
      toast.success('Zugriffsbeschränkung aktualisiert');
    } catch (error) {
      toast.error('Fehler beim Aktualisieren');
    }
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Zugriffsbeschränkungen ({restrictions.length})
        </CardTitle>
        <Button
          onClick={() => setShowCreate(!showCreate)}
          size="sm"
          className="gap-1"
        >
          <Plus className="w-4 h-4" />
          Neu
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Create Form */}
        {showCreate && (
          <div className="space-y-2 p-3 bg-gray-50 rounded border-2 border-gray-200">
            <Select value={newRestriction.type} onValueChange={(v) => setNewRestriction({ ...newRestriction, type: v })}>
              <SelectTrigger className="text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(RESTRICTION_TYPES).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              placeholder={
                newRestriction.type === 'ip_whitelist' ? '192.168.1.1' :
                newRestriction.type === 'geolocation' ? 'DE, AT, CH' :
                newRestriction.type === 'device_type' ? 'desktop, mobile' :
                'Wert eingeben'
              }
              value={newRestriction.value}
              onChange={(e) => setNewRestriction({ ...newRestriction, value: e.target.value })}
              className="text-sm"
            />

            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={newRestriction.active}
                onChange={(checked) => setNewRestriction({ ...newRestriction, active: checked })}
              />
              <span className="text-xs text-gray-700">Aktiv</span>
            </label>

            <div className="flex gap-2">
              <Button onClick={handleAddRestriction} disabled={isSaving} className="flex-1">
                Hinzufügen
              </Button>
              <Button onClick={() => setShowCreate(false)} variant="outline" className="flex-1">
                Abbrechen
              </Button>
            </div>
          </div>
        )}

        {/* Restrictions List */}
        {restrictions.length > 0 ? (
          <div className="space-y-2">
            {restrictions.map((restriction, idx) => (
              <div key={idx} className="p-3 border border-gray-200 rounded space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary" className="text-xs">
                        {RESTRICTION_TYPES[restriction.type]}
                      </Badge>
                      {restriction.active ? (
                        <Eye className="w-3 h-3 text-green-600" />
                      ) : (
                        <EyeOff className="w-3 h-3 text-gray-400" />
                      )}
                    </div>
                    <p className="text-xs font-mono text-gray-700 bg-gray-50 p-1 rounded truncate">
                      {restriction.value}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleRemoveRestriction(idx)}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-xs py-3">Keine Beschränkungen</p>
        )}

        <div className="p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p><strong>Info:</strong> Diese Beschränkungen wirken sich auf alle Zugriffe auf das Dokument aus.</p>
        </div>
      </CardContent>
    </Card>
  );
}