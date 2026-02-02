import React from 'react';
import { Button } from '@/components/ui/button';
import { Trash2, Archive, Edit, Copy, Download, X } from 'lucide-react';

export default function BulkActionsBar({ 
  selectedCount = 0,
  onDelete = null,
  onArchive = null,
  onEdit = null,
  onCopy = null,
  onDownload = null,
  onClear = null,
  actions = []
}) {
  if (selectedCount === 0) return null;

  const defaultActions = [
    { id: 'delete', label: 'Löschen', icon: Trash2, onClick: onDelete, variant: 'destructive' },
    { id: 'archive', label: 'Archivieren', icon: Archive, onClick: onArchive, variant: 'outline' },
    { id: 'edit', label: 'Bearbeiten', icon: Edit, onClick: onEdit, variant: 'outline' },
    { id: 'copy', label: 'Duplizieren', icon: Copy, onClick: onCopy, variant: 'outline' },
    { id: 'download', label: 'Herunterladen', icon: Download, onClick: onDownload, variant: 'outline' },
  ];

  const allActions = actions.length > 0 ? actions : defaultActions.filter(a => a.onClick);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t dark:border-gray-800 shadow-lg z-40 animate-in slide-in-from-bottom">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-sm">
            {selectedCount} ausgewählt
          </span>
        </div>

        <div className="flex items-center gap-2">
          {allActions.map(action => (
            action.onClick && (
              <Button
                key={action.id}
                size="sm"
                variant={action.variant || 'outline'}
                onClick={action.onClick}
                className="flex items-center gap-2"
              >
                {action.icon && <action.icon className="w-4 h-4" />}
                {action.label}
              </Button>
            )
          ))}
          <Button
            size="sm"
            variant="ghost"
            onClick={onClear}
            className="ml-2"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}