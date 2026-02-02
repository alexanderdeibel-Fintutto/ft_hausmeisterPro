import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Copy, Archive, Trash2, Share2, Download, Tag } from 'lucide-react';
import { toast } from 'sonner';

export default function BulkDocumentOperations({ documents, onOperationComplete }) {
  const [selectedDocs, setSelectedDocs] = useState(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const [bulkAction, setBulkAction] = useState('');

  const handleSelectAll = () => {
    if (selectedDocs.size === documents.length) {
      setSelectedDocs(new Set());
    } else {
      setSelectedDocs(new Set(documents.map(d => d.id)));
    }
  };

  const handleSelectDoc = (docId) => {
    const newSelected = new Set(selectedDocs);
    if (newSelected.has(docId)) {
      newSelected.delete(docId);
    } else {
      newSelected.add(docId);
    }
    setSelectedDocs(newSelected);
  };

  const handleBulkAction = async () => {
    if (selectedDocs.size === 0) {
      toast.error('Wählen Sie mindestens ein Dokument aus');
      return;
    }

    if (!bulkAction) {
      toast.error('Aktion auswählen');
      return;
    }

    setIsProcessing(true);
    try {
      const selectedIds = Array.from(selectedDocs);

      if (bulkAction === 'delete') {
        if (!confirm(`${selectedIds.length} Dokument(e) wirklich löschen?`)) {
          setIsProcessing(false);
          return;
        }
        
        for (const id of selectedIds) {
          await base44.asServiceRole.entities.Document.delete(id);
        }
      } else if (bulkAction === 'archive') {
        for (const id of selectedIds) {
          await base44.asServiceRole.entities.Document.update(id, { is_archived: true });
        }
      } else if (bulkAction === 'add-tags') {
        const tag = prompt('Tag eingeben:');
        if (tag) {
          for (const id of selectedIds) {
            const doc = documents.find(d => d.id === id);
            const tags = [...(doc.tags || []), tag];
            await base44.asServiceRole.entities.Document.update(id, { tags });
          }
        }
      } else if (bulkAction === 'download') {
        selectedIds.forEach(id => {
          const doc = documents.find(d => d.id === id);
          if (doc?.file_url) {
            window.open(doc.file_url, '_blank');
          }
        });
      } else if (bulkAction === 'copy') {
        for (const id of selectedIds) {
          const doc = documents.find(d => d.id === id);
          await base44.asServiceRole.entities.Document.create({
            ...doc,
            title: `${doc.title} (Kopie)`,
            id: undefined,
            created_date: undefined
          });
        }
      }

      toast.success(`${selectedIds.length} Dokument(e) aktualisiert`);
      setSelectedDocs(new Set());
      setBulkAction('');
      onOperationComplete?.();
    } catch (error) {
      console.error('Bulk action error:', error);
      toast.error('Fehler bei der Verarbeitung');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="text-sm">Massenvorgänge</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Selection Header */}
        <div className="flex items-center justify-between p-2 bg-white rounded border">
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={selectedDocs.size === documents.length && documents.length > 0}
              onChange={handleSelectAll}
            />
            <span className="text-sm text-gray-700">
              {selectedDocs.size > 0 ? `${selectedDocs.size} ausgewählt` : 'Alle auswählen'}
            </span>
          </label>
        </div>

        {/* Document List */}
        <div className="space-y-1 max-h-48 overflow-y-auto">
          {documents.map(doc => (
            <label key={doc.id} className="flex items-center gap-3 p-2 hover:bg-white rounded cursor-pointer">
              <Checkbox
                checked={selectedDocs.has(doc.id)}
                onChange={() => handleSelectDoc(doc.id)}
              />
              <span className="text-xs text-gray-700 flex-1 truncate">{doc.title}</span>
            </label>
          ))}
        </div>

        {/* Action Selector */}
        <div className="flex gap-2">
          <Select value={bulkAction} onValueChange={setBulkAction}>
            <SelectTrigger className="text-sm">
              <SelectValue placeholder="Aktion wählen" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="delete">Löschen</SelectItem>
              <SelectItem value="archive">Archivieren</SelectItem>
              <SelectItem value="add-tags">Tags hinzufügen</SelectItem>
              <SelectItem value="download">Herunterladen</SelectItem>
              <SelectItem value="copy">Kopieren</SelectItem>
            </SelectContent>
          </Select>

          <Button
            onClick={handleBulkAction}
            disabled={isProcessing || selectedDocs.size === 0}
            className="flex-1"
            size="sm"
          >
            {isProcessing ? 'Bearbeitet...' : 'Anwenden'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}