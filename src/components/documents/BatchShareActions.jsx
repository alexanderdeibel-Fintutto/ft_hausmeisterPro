import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertCircle, Trash2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function BatchShareActions({ shares, onSelectionChange, onSharesUpdated }) {
  const [selected, setSelected] = useState(new Set());
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSelectAll = () => {
    if (selected.size === shares.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(shares.map(s => s.id)));
    }
    onSelectionChange(selected.size === shares.length ? 0 : shares.length);
  };

  const handleSelectOne = (shareId) => {
    const newSelected = new Set(selected);
    if (newSelected.has(shareId)) {
      newSelected.delete(shareId);
    } else {
      newSelected.add(shareId);
    }
    setSelected(newSelected);
    onSelectionChange(newSelected.size);
  };

  const handleBulkRevoke = async () => {
    if (!confirm(`${selected.size} Freigabe(n) widerrufen?`)) return;

    setIsDeleting(true);
    try {
      const results = await Promise.allSettled(
        Array.from(selected).map(shareId =>
          base44.asServiceRole.entities.DocumentShare.update(shareId, {
            status: 'revoked'
          })
        )
      );

      const succeeded = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;

      if (failed === 0) {
        toast.success(`${succeeded} Freigabe(n) widerrufen`);
      } else {
        toast.error(`${succeeded} erfolgreich, ${failed} fehlgeschlagen`);
      }

      setSelected(new Set());
      onSharesUpdated();
    } catch (error) {
      console.error('Bulk revoke error:', error);
      toast.error('Fehler beim Widerrufen');
    } finally {
      setIsDeleting(false);
    }
  };

  if (shares.length === 0) return null;

  return (
    <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <div className="flex items-center gap-3">
        <Checkbox
          checked={selected.size === shares.length && shares.length > 0}
          indeterminate={selected.size > 0 && selected.size < shares.length}
          onChange={handleSelectAll}
          className="w-5 h-5"
        />
        <span className="text-sm font-medium text-gray-700">
          {selected.size} / {shares.length} ausgewählt
        </span>
      </div>

      {selected.size > 0 && (
        <Button
          onClick={handleBulkRevoke}
          disabled={isDeleting}
          size="sm"
          variant="destructive"
          className="gap-2"
        >
          <Trash2 className="w-4 h-4" />
          {isDeleting ? 'Widerrufen...' : 'Widerrufen'}
        </Button>
      )}
    </div>
  );
}

export function ShareCheckbox({ shareId, isSelected, onChange }) {
  return (
    <Checkbox
      checked={isSelected}
      onChange={() => onChange(shareId)}
      className="w-4 h-4"
    />
  );
}