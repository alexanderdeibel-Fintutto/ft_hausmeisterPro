import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, ZoomIn, ZoomOut, Download, RotateCw } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentPreview({ document, isOpen, onClose }) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [loading, setLoading] = useState(true);

  if (!isOpen || !document) return null;

  const isPDF = document.mime_type === 'application/pdf';
  const isImage = document.mime_type?.startsWith('image/');
  const isText = document.mime_type?.includes('text') || document.mime_type?.includes('word') || document.mime_type?.includes('spreadsheet');

  const handleZoom = (direction) => {
    setScale(prev => Math.max(0.5, Math.min(3, prev + (direction === 'in' ? 0.2 : -0.2))));
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <Card className="w-full h-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <CardHeader className="flex items-center justify-between pb-3">
          <CardTitle className="text-sm truncate flex-1">{document.title}</CardTitle>
          <div className="flex gap-2">
            {(isPDF || isImage) && (
              <>
                <Button onClick={() => handleZoom('out')} size="sm" variant="ghost" className="gap-1">
                  <ZoomOut className="w-4 h-4" />
                </Button>
                <span className="text-xs text-gray-600 px-2 py-2">{Math.round(scale * 100)}%</span>
                <Button onClick={() => handleZoom('in')} size="sm" variant="ghost" className="gap-1">
                  <ZoomIn className="w-4 h-4" />
                </Button>
                <Button onClick={handleRotate} size="sm" variant="ghost" className="gap-1">
                  <RotateCw className="w-4 h-4" />
                </Button>
              </>
            )}
            <Button onClick={() => window.open(document.file_url)} size="sm" variant="ghost" className="gap-1">
              <Download className="w-4 h-4" />
            </Button>
            <Button onClick={onClose} size="sm" variant="ghost" className="gap-1">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>

        {/* Content */}
        <CardContent className="flex-1 overflow-auto bg-gray-100 flex items-center justify-center">
          {isPDF && (
            <iframe
              src={`${document.file_url}#page=1`}
              className="w-full h-full"
              style={{ transform: `scale(${scale}) rotate(${rotation}deg)` }}
              onLoad={() => setLoading(false)}
            />
          )}
          {isImage && (
            <img
              src={document.file_url}
              alt={document.title}
              className="max-w-full max-h-full"
              style={{ transform: `scale(${scale}) rotate(${rotation}deg)`, transition: 'transform 0.2s' }}
              onLoad={() => setLoading(false)}
            />
          )}
          {isText && (
            <iframe
              src={`https://docs.google.com/gview?url=${encodeURIComponent(document.file_url)}&embedded=true`}
              className="w-full h-full"
              onLoad={() => setLoading(false)}
            />
          )}
          {!isPDF && !isImage && !isText && (
            <div className="text-center text-gray-500">
              <p className="text-sm mb-2">Vorschau nicht verfügbar</p>
              <Button onClick={() => window.open(document.file_url)}>Datei öffnen</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}