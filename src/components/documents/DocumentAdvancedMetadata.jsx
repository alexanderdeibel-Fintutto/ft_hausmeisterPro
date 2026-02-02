import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Edit2, Database } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAdvancedMetadata({ document }) {
  const [metadata, setMetadata] = useState(document?.custom_metadata || {});
  const [isEditing, setIsEditing] = useState(false);
  const [newMeta, setNewMeta] = useState({ key: '', value: '' });

  const handleAddMetadata = () => {
    if (!newMeta.key.trim() || !newMeta.value.trim()) {
      toast.error('Schlüssel und Wert erforderlich');
      return;
    }

    const updated = { ...metadata, [newMeta.key]: newMeta.value };
    setMetadata(updated);
    setNewMeta({ key: '', value: '' });
    toast.success('Metadaten hinzugefügt');
  };

  const handleRemoveMetadata = (key) => {
    const updated = { ...metadata };
    delete updated[key];
    setMetadata(updated);
    toast.success('Metadaten entfernt');
  };

  const handleSave = async () => {
    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        custom_metadata: metadata
      });
      setIsEditing(false);
      toast.success('Metadaten gespeichert');
    } catch (error) {
      toast.error('Fehler beim Speichern');
    }
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <Database className="w-4 h-4" />
          Custom Metadaten
        </CardTitle>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)} size="sm" variant="outline">
            <Edit2 className="w-3 h-3" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {isEditing ? (
          <div className="space-y-2 p-3 bg-gray-50 rounded">
            <div className="flex gap-2">
              <Input
                placeholder="Schlüssel"
                value={newMeta.key}
                onChange={(e) => setNewMeta({ ...newMeta, key: e.target.value })}
                className="text-xs"
              />
              <Input
                placeholder="Wert"
                value={newMeta.value}
                onChange={(e) => setNewMeta({ ...newMeta, value: e.target.value })}
                className="text-xs"
              />
              <Button onClick={handleAddMetadata} size="sm" className="gap-1">
                <Plus className="w-3 h-3" />
              </Button>
            </div>

            {Object.entries(metadata).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between p-2 bg-white rounded border">
                <div className="text-xs">
                  <p className="font-bold text-gray-900">{key}</p>
                  <p className="text-gray-600">{value}</p>
                </div>
                <Button
                  onClick={() => handleRemoveMetadata(key)}
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                >
                  <Trash2 className="w-3 h-3 text-red-600" />
                </Button>
              </div>
            ))}

            <div className="flex gap-2">
              <Button onClick={handleSave} className="flex-1">Speichern</Button>
              <Button onClick={() => setIsEditing(false)} variant="outline" className="flex-1">
                Abbrechen
              </Button>
            </div>
          </div>
        ) : Object.keys(metadata).length > 0 ? (
          <div className="space-y-2">
            {Object.entries(metadata).map(([key, value]) => (
              <div key={key} className="p-2 bg-gray-50 rounded text-xs">
                <p className="font-bold text-gray-900">{key}</p>
                <p className="text-gray-600">{value}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-500 text-center py-3">Keine Metadaten</p>
        )}
      </CardContent>
    </Card>
  );
}