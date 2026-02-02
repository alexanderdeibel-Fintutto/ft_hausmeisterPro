import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  Download,
  Share2,
  Trash2,
  Archive,
  Eye,
  Copy,
  Lock,
  MoreVertical,
} from 'lucide-react';

export default function DocumentQuickActions({
  document,
  onDownload,
  onShare,
  onDelete,
  onArchive,
  onPreview,
  onEncrypt,
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreVertical className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {onPreview && (
          <DropdownMenuItem onClick={onPreview} className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Vorschau
          </DropdownMenuItem>
        )}
        
        {onDownload && (
          <DropdownMenuItem onClick={onDownload} className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Herunterladen
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        {onShare && (
          <DropdownMenuItem onClick={onShare} className="flex items-center gap-2">
            <Share2 className="w-4 h-4" />
            Teilen
          </DropdownMenuItem>
        )}

        {onEncrypt && (
          <DropdownMenuItem onClick={onEncrypt} className="flex items-center gap-2">
            <Lock className="w-4 h-4" />
            Verschlüsseln
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        {onArchive && (
          <DropdownMenuItem onClick={onArchive} className="flex items-center gap-2">
            <Archive className="w-4 h-4" />
            Archivieren
          </DropdownMenuItem>
        )}

        {onDelete && (
          <DropdownMenuItem
            onClick={onDelete}
            className="flex items-center gap-2 text-red-600"
          >
            <Trash2 className="w-4 h-4" />
            Löschen
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}