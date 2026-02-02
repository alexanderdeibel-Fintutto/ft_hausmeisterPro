import React, { useState } from 'react';
import { supabase } from '../services/supabase';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Copy, Trash2, Archive, Tag } from 'lucide-react';
import { toast } from 'sonner';

export default function BulkActions({ documents, onRefresh }) {
  const [selected, setSelected] = useState(new Set());
  const [loading, setLoading] = useState(false);

  const toggleSelection = (id) => {
    const newSelected = new Set(selected);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelected(newSelected);
  };

  const toggleAll = () => {
    if (selected.size === documents.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(documents.map(d => d.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm('Wirklich löschen?')) return;

    try {
      setLoading(true);
      const { error } = await supabase
        .from('documents')
        .delete()
        .in('id', Array.from(selected));

      if (error) throw error;
      toast.success(`${selected.size} Dokument(e) gelöscht`);
      setSelected(new Set());
      onRefresh?.();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Fehler beim Löschen');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkArchive = async () => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('documents')
        .update({ is_archived: true })
        .in('id', Array.from(selected));

      if (error) throw error;
      toast.success(`${selected.size} Dokument(e) archiviert`);
      setSelected(new Set());
      onRefresh?.();
    } catch (error) {
      console.error('Archive error:', error);
      toast.error('Fehler beim Archivieren');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkTag = async (tag) => {
    try {
      setLoading(true);
      for (const docId of selected) {
        const doc = documents.find(d => d.id === docId);
        const newTags = [...(doc.tags || []), tag].filter((t, i, a) => a.indexOf(t) === i);
        await supabase
          .from('documents')
          .update({ tags: newTags })
          .eq('id', docId);
      }
      toast.success(`Tag zu ${selected.size} Dokument(en) hinzugefügt`);
      setSelected(new Set());
      onRefresh?.();
    } catch (error) {
      console.error('Tag error:', error);
      toast.error('Fehler beim Taggen');
    } finally {
      setLoading(false);
    }
  };

  if (selected.size === 0) {
    return null;
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-900">
          {selected.size} Dokument(e) ausgewählt
        </p>
        <Button
          onClick={() => setSelected(new Set())}
          variant="outline"
          size="sm"
          className="h-7"
        >
          Abbrechen
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Button
          onClick={() => handleBulkTag('wichtig')}
          disabled={loading}
          variant="outline"
          size="sm"
          className="h-8"
        >
          <Tag className="w-3 h-3 mr-1" />
          Taggen
        </Button>

        <Button
          onClick={handleBulkArchive}
          disabled={loading}
          variant="outline"
          size="sm"
          className="h-8"
        >
          <Archive className="w-3 h-3 mr-1" />
          Archivieren
        </Button>

        <Button
          onClick={handleBulkDelete}
          disabled={loading}
          variant="destructive"
          size="sm"
          className="h-8"
        >
          <Trash2 className="w-3 h-3 mr-1" />
          Löschen
        </Button>
      </div>
    </div>
  );
}