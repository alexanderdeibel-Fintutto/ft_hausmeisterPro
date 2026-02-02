import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Share2, MoreVertical, ChevronLeft, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentMobileOptimized({ document, onBack }) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const link = document.createElement('a');
      link.href = document.file_url;
      link.download = document.file_name;
      link.click();
      toast.success('Heruntergeladen');
    } catch (error) {
      toast.error('Download fehlgeschlagen');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b p-3 flex items-center justify-between">
        <Button onClick={onBack} variant="ghost" size="sm" className="h-9 w-9 p-0">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="flex-1 text-sm font-bold text-gray-900 px-2 truncate">{document?.title}</h1>
        <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
          <MoreVertical className="w-5 h-5" />
        </Button>
      </div>

      {/* Document Info */}
      <div className="px-3 space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className="bg-blue-100 text-blue-800 text-xs">{document?.document_type}</Badge>
          <Badge variant="outline" className="text-xs">{((document?.file_size || 0) / 1024 / 1024).toFixed(2)} MB</Badge>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed">{document?.description}</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2 px-3">
        <Button
          onClick={handleDownload}
          disabled={isDownloading}
          className="gap-2 h-12 text-xs"
        >
          <Download className="w-4 h-4" />
          Laden
        </Button>
        <Button
          onClick={() => toast.success('In Zwischenablage kopiert')}
          variant="outline"
          className="gap-2 h-12 text-xs"
        >
          <Share2 className="w-4 h-4" />
          Teilen
        </Button>
      </div>

      {/* Preview */}
      <div className="px-3">
        <Card className="overflow-hidden">
          <div className="bg-gray-100 flex items-center justify-center p-4 aspect-video">
            <Eye className="w-12 h-12 text-gray-400" />
          </div>
          <CardContent className="p-3 text-center text-xs text-gray-600">
            Vorschau nicht verfügbar
          </CardContent>
        </Card>
      </div>

      {/* Tags */}
      {document?.tags && document.tags.length > 0 && (
        <div className="px-3 space-y-2">
          <p className="text-xs font-bold text-gray-900">Tags</p>
          <div className="flex flex-wrap gap-1">
            {document.tags.map(tag => (
              <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
            ))}
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="px-3 py-3 bg-gray-50 rounded space-y-2 text-xs">
        <p className="text-gray-600">
          <strong>Erstellt:</strong> {new Date(document?.created_date).toLocaleDateString('de-DE')}
        </p>
        <p className="text-gray-600">
          <strong>Hochgeladen von:</strong> {document?.uploaded_by_name}
        </p>
      </div>
    </div>
  );
}