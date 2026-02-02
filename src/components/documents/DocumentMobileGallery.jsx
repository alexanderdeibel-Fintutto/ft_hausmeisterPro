import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Share2, Download, X } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentMobileGallery({ documents = [], initialIndex = 0 }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const current = documents[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? documents.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === documents.length - 1 ? 0 : prev + 1));
  };

  const handleShare = () => {
    toast.success('Link kopiert');
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = current.file_url;
    link.download = current.file_name;
    link.click();
    toast.success('Heruntergeladen');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-95 z-50 flex flex-col">
      {/* Top Controls */}
      <div className="flex items-center justify-between p-3 bg-black bg-opacity-50">
        <span className="text-white text-sm font-medium">
          {currentIndex + 1} / {documents.length}
        </span>
        <p className="text-white text-xs truncate max-w-48">{current?.title}</p>
      </div>

      {/* Image/Document */}
      <div className="flex-1 flex items-center justify-center bg-black">
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-center text-gray-400">
            <p className="text-sm">Dokument-Vorschau</p>
            <p className="text-xs mt-1">{current?.file_name}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between p-3 bg-black bg-opacity-50">
        <Button
          onClick={handlePrev}
          variant="ghost"
          size="sm"
          className="h-10 w-10 p-0 text-white hover:bg-white hover:bg-opacity-10"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>

        <div className="flex gap-2">
          <Button
            onClick={handleShare}
            size="sm"
            variant="ghost"
            className="gap-1 text-xs text-white hover:bg-white hover:bg-opacity-10"
          >
            <Share2 className="w-4 h-4" />
            Teilen
          </Button>
          <Button
            onClick={handleDownload}
            size="sm"
            variant="ghost"
            className="gap-1 text-xs text-white hover:bg-white hover:bg-opacity-10"
          >
            <Download className="w-4 h-4" />
            Laden
          </Button>
        </div>

        <Button
          onClick={handleNext}
          variant="ghost"
          size="sm"
          className="h-10 w-10 p-0 text-white hover:bg-white hover:bg-opacity-10"
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}