import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Archive, Copy } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function BulkActions({ selectedIds, entityType, onComplete }) {
  const [loading, setLoading] = useState(false);

  const handleBulkDelete = async () => {
    if (!confirm(`${selectedIds.length} Einträge wirklich löschen?`)) return;

    setLoading(true);
    try {
      for (const id of selectedIds) {
        await base44.entities[entityType].delete(id);
      }
      toast.success(`${selectedIds.length} gelöscht`);
      onComplete();
    } catch (err) {
      toast.error('Fehler beim Löschen');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkArchive = async () => {
    setLoading(true);
    try {
      for (const id of selectedIds) {
        await base44.entities[entityType].update(id, {
          is_archived: true
        });
      }
      toast.success(`${selectedIds.length} archiviert`);
      onComplete();
    } catch (err) {
      toast.error('Fehler beim Archivieren');
    } finally {
      setLoading(false);
    }
  };

  if (selectedIds.length === 0) return null;

  return (
    <Card className="fixed bottom-6 left-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 shadow-lg">
      <CardContent className="pt-4 space-y-3">
        <p className="text-sm font-medium text-gray-900">
          {selectedIds.length} ausgewählt
        </p>

        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={handleBulkDelete}
            disabled={loading}
            className="flex-1 bg-red-600"
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Löschen
          </Button>
          <Button
            size="sm"
            onClick={handleBulkArchive}
            disabled={loading}
            variant="outline"
            className="flex-1"
          >
            <Archive className="w-4 h-4 mr-1" />
            Archiv
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}