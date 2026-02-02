import React, { useState, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Archive, Download, Share2, Trash2, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentTouchActions({ document, onArchive, onDelete, onShare }) {
  const [startX, setStartX] = useState(0);
  const [currentX, setCurrentX] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [action, setAction] = useState(null);
  const cardRef = useRef(null);

  const handleTouchStart = (e) => {
    setStartX(e.touches[0].clientX);
  };

  const handleTouchMove = (e) => {
    const currentTouch = e.touches[0].clientX;
    const diff = startX - currentTouch;
    setCurrentX(Math.min(0, -diff));
  };

  const handleTouchEnd = () => {
    if (Math.abs(currentX) > 80) {
      setIsOpen(true);
    } else {
      setCurrentX(0);
    }
  };

  const handleAction = (actionType) => {
    setAction(actionType);
    setIsOpen(false);
    setCurrentX(0);

    if (actionType === 'download') {
      const link = document.createElement('a');
      link.href = document.file_url;
      link.download = document.file_name;
      link.click();
      toast.success('Heruntergeladen');
    } else if (actionType === 'share') {
      onShare?.();
    } else if (actionType === 'archive') {
      onArchive?.();
    } else if (actionType === 'delete') {
      onDelete?.();
    }
  };

  return (
    <div
      ref={cardRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden"
    >
      {/* Background Actions */}
      {isOpen && (
        <div className="absolute inset-0 bg-red-50 flex items-center justify-end gap-1 pr-2 z-0">
          <Button
            onClick={() => handleAction('archive')}
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-orange-600"
            title="Archivieren"
          >
            <Archive className="w-4 h-4" />
          </Button>
          <Button
            onClick={() => handleAction('delete')}
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-red-600"
            title="Löschen"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Main Card */}
      <Card
        className="relative z-10 transition-transform"
        style={{ transform: `translateX(${currentX}px)` }}
      >
        <CardContent className="p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{document?.title}</p>
              <p className="text-xs text-gray-500 line-clamp-1">{document?.description}</p>
            </div>
            <Button
              onClick={() => setIsOpen(!isOpen)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 flex-shrink-0"
            >
              <MoreVertical className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}