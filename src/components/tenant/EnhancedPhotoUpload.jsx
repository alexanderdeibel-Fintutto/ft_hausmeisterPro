import React, { useState, useRef } from 'react';
import { Camera, Upload, X, Image as ImageIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function EnhancedPhotoUpload({ photos, onPhotosChange, disabled }) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const compressImage = async (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1200;
          const MAX_HEIGHT = 1200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob((blob) => {
            resolve(new File([blob], file.name, { type: 'image/jpeg' }));
          }, 'image/jpeg', 0.8);
        };
      };
    });
  };

  const handleFileSelect = async (files) => {
    const fileArray = Array.from(files);

    if (photos.length + fileArray.length > 10) {
      toast.error('Maximal 10 Fotos erlaubt');
      return;
    }

    try {
      setUploading(true);

      const newPhotos = [];
      for (const file of fileArray) {
        if (!file.type.startsWith('image/')) {
          toast.error('Nur Bilddateien erlaubt');
          continue;
        }

        const compressed = await compressImage(file);
        const reader = new FileReader();
        reader.readAsDataURL(compressed);
        reader.onload = () => {
          newPhotos.push({
            id: Math.random().toString(36).substr(2, 9),
            data: reader.result,
            name: file.name,
            size: file.size
          });

          if (newPhotos.length === fileArray.length) {
            onPhotosChange([...photos, ...newPhotos]);
            toast.success(`${newPhotos.length} Foto(s) hinzugefügt`);
          }
        };
      }
    } catch (error) {
      console.error('Error processing photos:', error);
      toast.error('Fehler beim Verarbeiten');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (id) => {
    onPhotosChange(photos.filter(p => p.id !== id));
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-900">
        📸 Fotos hochladen (max. 10)
      </label>

      {/* Upload Options */}
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || uploading || photos.length >= 10}
          variant="outline"
          className="justify-center"
        >
          <Upload className="w-4 h-4 mr-2" />
          <span className="text-xs sm:text-sm">Dateien</span>
        </Button>

        <Button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          disabled={disabled || uploading || photos.length >= 10}
          variant="outline"
          className="justify-center"
        >
          <Camera className="w-4 h-4 mr-2" />
          <span className="text-xs sm:text-sm">Kamera</span>
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
        />

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
        />
      </div>

      {/* Photo Preview */}
      {photos.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="relative group rounded-lg overflow-hidden bg-gray-100 aspect-square"
            >
              <img
                src={photo.data}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removePhoto(photo.id)}
                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 text-center">
                {((photo.size || 0) / 1024).toFixed(0)} KB
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Counter */}
      <p className="text-xs text-gray-500">
        {photos.length}/10 Fotos
        {uploading && ' • wird verarbeitet...'}
      </p>
    </div>
  );
}