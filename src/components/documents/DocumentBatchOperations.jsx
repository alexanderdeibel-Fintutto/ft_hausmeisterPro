import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Copy, Trash2, Tag, Loader, Files } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentBatchOperations({ documents = [] }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [operation, setOperation] = useState(null);

  const toggleSelectAll = () => {
    if (selectedIds.length === documents.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(documents.map(d => d.id));
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleBatchAddTag = async () => {
    if (!newTag.trim()) {
      toast.error('Tag erforderlich');
      return;
    }

    setIsProcessing(true);
    try {
      let successCount = 0;
      for (const docId of selectedIds) {
        const doc = documents.find(d => d.id === docId);
        if (doc) {
          const updatedTags = [...(doc.tags || []), newTag];
          await base44.asServiceRole.entities.Document.update(docId, {
            tags: [...new Set(updatedTags)]
          });
          successCount++;
        }
      }
      toast.success(`${successCount} Dokumente mit Tag versehen`);
      setNewTag('');
      setSelectedIds([]);
      setOperation(null);
    } catch (error) {
      toast.error('Fehler beim Hinzufügen von Tags');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBatchDelete = async () => {
    if (!confirm(`${selectedIds.length} Dokumente wirklich löschen?`)) return;

    setIsProcessing(true);
    try {
      let successCount = 0;
      for (const docId of selectedIds) {
        await base44.asServiceRole.entities.Document.delete(docId);
        successCount++;
      }
      toast.success(`${successCount} Dokumente gelöscht`);
      setSelectedIds([]);
      setOperation(null);
    } catch (error) {
      toast.error('Fehler beim Löschen');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBatchArchive = async () => {
    setIsProcessing(true);
    try {
      let successCount = 0;
      for (const docId of selectedIds) {
        await base44.asServiceRole.entities.Document.update(docId, {
          is_archived: true
        });
        successCount++;
      }
      toast.success(`${successCount} Dokumente archiviert`);
      setSelectedIds([]);
      setOperation(null);
    } catch (error) {
      toast.error('Fehler beim Archivieren');
    } finally {
      setIsProcessing(false);
    }
  };

  if (documents.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Files className="w-4 h-4" />
          Batch-Operationen ({selectedIds.length}/{documents.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Selection Controls */}
        <div className="flex gap-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={selectedIds.length === documents.length && documents.length > 0}
              onChange={toggleSelectAll}
            />
            <span className="text-xs font-medium">Alle wählen</span>
          </label>
        </div>

        {/* Documents List */}
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {documents.map(doc => (
            <label key={doc.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100">
              <Checkbox
                checked={selectedIds.includes(doc.id)}
                onChange={() => toggleSelect(doc.id)}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-900 truncate">{doc.title}</p>
              </div>
            </label>
          ))}
        </div>

        {/* Actions */}
        {selectedIds.length > 0 && (
          <div className="space-y-2 p-3 bg-blue-50 rounded border border-blue-200">
            {!operation ? (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={() => setOperation('tag')}
                  size="sm"
                  variant="outline"
                  className="gap-1 text-xs"
                >
                  <Tag className="w-3 h-3" />
                  Tags
                </Button>
                <Button
                  onClick={() => setOperation('archive')}
                  size="sm"
                  variant="outline"
                  className="gap-1 text-xs"
                >
                  <Copy className="w-3 h-3" />
                  Archiv
                </Button>
                <Button
                  onClick={() => setOperation('delete')}
                  size="sm"
                  variant="outline"
                  className="gap-1 text-xs text-red-600"
                >
                  <Trash2 className="w-3 h-3" />
                  Löschen
                </Button>
                <Button
                  onClick={() => setSelectedIds([])}
                  size="sm"
                  variant="outline"
                  className="text-xs"
                >
                  Abbrechen
                </Button>
              </div>
            ) : operation === 'tag' ? (
              <div className="space-y-2">
                <Input
                  placeholder="Tag eingeben..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="text-sm"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleBatchAddTag}
                    disabled={isProcessing || !newTag.trim()}
                    className="flex-1 gap-1 text-xs"
                  >
                    {isProcessing ? <Loader className="w-3 h-3 animate-spin" /> : <Tag className="w-3 h-3" />}
                    Hinzufügen
                  </Button>
                  <Button
                    onClick={() => setOperation(null)}
                    variant="outline"
                    className="flex-1 text-xs"
                  >
                    Zurück
                  </Button>
                </div>
              </div>
            ) : operation === 'delete' ? (
              <div className="space-y-2">
                <p className="text-xs text-red-800">Sind Sie sicher?</p>
                <div className="flex gap-2">
                  <Button
                    onClick={handleBatchDelete}
                    disabled={isProcessing}
                    className="flex-1 gap-1 text-xs bg-red-600 hover:bg-red-700"
                  >
                    {isProcessing ? <Loader className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                    Löschen
                  </Button>
                  <Button
                    onClick={() => setOperation(null)}
                    variant="outline"
                    className="flex-1 text-xs"
                  >
                    Abbrechen
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-gray-700">Archivieren?</p>
                <div className="flex gap-2">
                  <Button
                    onClick={handleBatchArchive}
                    disabled={isProcessing}
                    className="flex-1 gap-1 text-xs"
                  >
                    {isProcessing ? <Loader className="w-3 h-3 animate-spin" /> : <Copy className="w-3 h-3" />}
                    Bestätigen
                  </Button>
                  <Button
                    onClick={() => setOperation(null)}
                    variant="outline"
                    className="flex-1 text-xs"
                  >
                    Abbrechen
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}