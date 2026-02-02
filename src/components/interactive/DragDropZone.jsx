import React, { useState } from 'react';
import { Upload, File, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function DragDropZone({ 
  onFilesSelected = null,
  acceptedTypes = ['image/*', '.pdf', '.doc', '.docx'],
  maxSize = 10 * 1024 * 1024,
  label = 'Dateien hier ablegen oder klicken zum Hochladen'
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const validateFiles = (files) => {
    const errors = [];
    
    Array.from(files).forEach(file => {
      if (file.size > maxSize) {
        errors.push(`${file.name} ist zu groß (max. ${(maxSize / 1024 / 1024).toFixed(0)}MB)`);
      }
    });

    return errors;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    const errors = validateFiles(files);
    
    if (errors.length > 0) {
      setError(errors.join(', '));
      return;
    }

    setError(null);
    const newFiles = Array.from(files);
    setUploadedFiles(prev => [...prev, ...newFiles.map(f => ({ name: f.name, size: f.size }))]);
    
    if (onFilesSelected) {
      onFilesSelected(files);
    }
  };

  const handleFileInput = (e) => {
    const files = e.target.files;
    const errors = validateFiles(files);
    
    if (errors.length > 0) {
      setError(errors.join(', '));
      return;
    }

    setError(null);
    const newFiles = Array.from(files);
    setUploadedFiles(prev => [...prev, ...newFiles.map(f => ({ name: f.name, size: f.size }))]);
    
    if (onFilesSelected) {
      onFilesSelected(files);
    }
  };

  return (
    <div className="space-y-4">
      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`block relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <input
          type="file"
          multiple
          onChange={handleFileInput}
          className="hidden"
          accept={acceptedTypes.join(',')}
        />
        <Upload className={`w-8 h-8 mx-auto mb-2 ${isDragging ? 'text-blue-600' : 'text-gray-400'}`} />
        <p className="text-sm font-medium text-gray-900">{label}</p>
        <p className="text-xs text-gray-500 mt-1">
          Max. Größe: {(maxSize / 1024 / 1024).toFixed(0)}MB
        </p>
      </label>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Hochgeladene Dateien ({uploadedFiles.length})</p>
          <div className="space-y-2">
            {uploadedFiles.map((file, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                <File className="w-4 h-4 text-gray-400" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)}MB
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}