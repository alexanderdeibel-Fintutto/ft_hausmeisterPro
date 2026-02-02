import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { X, Plus, Edit2, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentMetadataManager({ document }) {
  const [metadata, setMetadata] = useState(document?.metadata || {});
  const [isEditing, setIsEditing] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleAddMetadata = async () => {
    if (!newKey.trim() || !newValue.trim()) {
      toast.error('Schlüssel und Wert erforderlich');
      return;
    }

    const updatedMetadata = { ...metadata, [newKey]: newValue };
    
    setIsSaving(true);
    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        metadata: updatedMetadata
      });
      
      setMetadata(updatedMetadata);
      setNewKey('');
      setNewValue('');
      toast.success('Metadaten hinzugefügt');
    } catch (error) {
      toast.error('Fehler beim Hinzufügen');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveMetadata = async (key) => {
    const updatedMetadata = { ...metadata };
    delete updatedMetadata[key];

    try {
      await base44.asServiceRole.entities.Document.update(document.id, {
        metadata: updatedMetadata
      });
      
      setMetadata(updatedMetadata);
      toast.success('Metadaten entfernt');
    } catch (error) {
      toast.error('Fehler beim Entfernen');
    }
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm">Metadaten</CardTitle>
        <Button
          onClick={() => setIsEditing(!isEditing)}
          variant="ghost"
          size="sm"
          className="gap-1"
        >
          <Edit2 className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Metadata List */}
        {Object.keys(metadata).length > 0 ? (
          <div className="space-y-2">
            {Object.entries(metadata).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-900">{key}</p>
                  <p className="text-xs text-gray-600 truncate">{String(value)}</p>
                </div>
                {isEditing && (
                  <Button
                    onClick={() => handleRemoveMetadata(key)}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <X className="w-4 h-4 text-red-600" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-xs py-3">Keine Metadaten</p>
        )}

        {/* Add Metadata */}
        {isEditing && (
          <div className="space-y-2 p-3 bg-gray-50 rounded border-2 border-gray-200">
            <Input
              placeholder="Schlüssel"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              className="text-sm"
            />
            <Input
              placeholder="Wert"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              className="text-sm"
            />
            <Button
              onClick={handleAddMetadata}
              disabled={isSaving || !newKey.trim() || !newValue.trim()}
              className="w-full gap-1 text-sm"
            >
              <Plus className="w-4 h-4" />
              Hinzufügen
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}