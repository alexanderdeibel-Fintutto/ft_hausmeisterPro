import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Download, Share2 } from 'lucide-react';
import { toast } from 'sonner';

export default function MobileDocumentViewer({ document, onClose }) {
  const [zoom, setZoom] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 15;

  const handleZoom = (direction) => {
    const newZoom = direction === 'in' ? Math.min(zoom + 20, 200) : Math.max(zoom - 20, 50);
    setZoom(newZoom);
  };

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b p-3 flex items-center justify-between">
        <Button size="sm" variant="ghost" onClick={onClose} className="gap-2">
          <ChevronLeft className="w-4 h-4" />
          Zurück
        </Button>
        <p className="text-xs font-medium text-gray-900 truncate flex-1 text-center px-2">
          {document?.title}
        </p>
        <Badge className="bg-blue-100 text-blue-800 text-xs">
          {zoom}%
        </Badge>
      </div>

      {/* Document Area */}
      <div className="flex-1 overflow-auto bg-black flex items-center justify-center">
        <div
          className="bg-white rounded shadow-lg"
          style={{
            width: `${zoom}%`,
            height: 'auto',
            maxHeight: '100vh'
          }}
        >
          <div className="p-4 bg-gray-100 text-center text-sm text-gray-600">
            Seite {currentPage} / {totalPages}
          </div>
          <div className="p-6 text-gray-900 text-sm leading-relaxed">
            <p>Dokument-Vorschau: {document?.title}</p>
            <p className="text-gray-600 mt-2 text-xs">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit.
              Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white border-t p-3 space-y-3">
        {/* Page Navigation */}
        <div className="flex items-center justify-between gap-2">
          <Button
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            size="sm"
            variant="outline"
            className="flex-1 gap-1"
          >
            <ChevronLeft className="w-3 h-3" />
            Zurück
          </Button>
          <span className="text-xs font-medium px-2">
            {currentPage} / {totalPages}
          </span>
          <Button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            size="sm"
            variant="outline"
            className="flex-1 gap-1"
          >
            Weiter
            <ChevronRight className="w-3 h-3" />
          </Button>
        </div>

        {/* Zoom & Actions */}
        <div className="flex gap-2">
          <Button onClick={() => handleZoom('out')} size="sm" variant="outline" className="flex-1 gap-1">
            <ZoomOut className="w-3 h-3" />
            -
          </Button>
          <Button onClick={() => handleZoom('in')} size="sm" variant="outline" className="flex-1 gap-1">
            <ZoomIn className="w-3 h-3" />
            +
          </Button>
          <Button onClick={() => toast.success('Heruntergeladen')} size="sm" className="flex-1 gap-1">
            <Download className="w-3 h-3" />
            DL
          </Button>
          <Button onClick={() => toast.success('Freigegeben')} size="sm" variant="outline" className="flex-1 gap-1">
            <Share2 className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}