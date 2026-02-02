import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Upload, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { toast } from 'sonner';

export default function BatchDocumentUpload() {
  const [files, setFiles] = useState([]);
  const [docType, setDocType] = useState('generic');
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState(null);

  const handleFilesSelected = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    setFiles(prev => [...prev, ...selectedFiles]);
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error('Bitte mindestens eine Datei auswählen');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('files', file);
      });
      formData.append('docType', docType);

      const response = await fetch(
        `${import.meta.env.VITE_BASE44_API_URL || 'https://aaefocdqgdgexkcrjhks.supabase.co'}/functions/v1/batchProcessDocuments`,
        {
          method: 'POST',
          body: formData,
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('base44_token') || ''}`
          }
        }
      );

      const data = await response.json();
      setResults(data);
      setFiles([]);
      toast.success(`${data.successful} Dokument${data.successful !== 1 ? 'e' : ''} erfolgreich verarbeitet`);
    } catch (err) {
      toast.error('Fehler beim Upload');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const progress = files.length > 0 ? 50 : 0;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-blue-600" />
            Mehrere Dokumente verarbeiten
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Document Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dokumenttyp
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              disabled={uploading}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="generic">Allgemein</option>
              <option value="mietvertrag">Mietvertrag</option>
              <option value="nebenkostenabrechnung">Nebenkosten-Abrechnung</option>
            </select>
          </div>

          {/* File Input */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
            <input
              type="file"
              id="fileInput"
              onChange={handleFilesSelected}
              disabled={uploading}
              multiple
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              className="hidden"
            />
            <label htmlFor="fileInput" className="cursor-pointer">
              <div className="flex flex-col items-center gap-2">
                <Upload className="w-8 h-8 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">
                  Dateien hier ziehen oder klicken
                </span>
                <span className="text-xs text-gray-500">
                  PDF, Word, Bilder unterstützt
                </span>
              </div>
            </label>
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">
                {files.length} Datei{files.length !== 1 ? 'en' : ''} ausgewählt
              </p>
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm text-gray-700">{file.name}</span>
                  <button
                    onClick={() => removeFile(idx)}
                    className="text-xs text-red-600 hover:text-red-800"
                    disabled={uploading}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Upload Button */}
          <Button
            onClick={handleUpload}
            disabled={files.length === 0 || uploading}
            className="w-full"
          >
            {uploading ? (
              <Loader className="w-4 h-4 animate-spin mr-2" />
            ) : null}
            {uploading ? 'Wird verarbeitet...' : 'Verarbeiten'}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {results && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ergebnisse</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 bg-blue-50 rounded">
                <p className="text-2xl font-bold text-blue-600">{results.total}</p>
                <p className="text-xs text-blue-700">Gesamt</p>
              </div>
              <div className="p-2 bg-green-50 rounded">
                <p className="text-2xl font-bold text-green-600">{results.successful}</p>
                <p className="text-xs text-green-700">Erfolgreich</p>
              </div>
              <div className="p-2 bg-red-50 rounded">
                <p className="text-2xl font-bold text-red-600">{results.failed}</p>
                <p className="text-xs text-red-700">Fehler</p>
              </div>
            </div>

            {results.results.map((result, idx) => (
              <div
                key={idx}
                className={`p-3 border rounded-lg ${
                  result.success
                    ? 'bg-green-50 border-green-200'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-start gap-2">
                  {result.success ? (
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="text-sm">
                    <p className="font-medium">{result.filename}</p>
                    {result.error && (
                      <p className="text-xs text-red-700 mt-1">{result.error}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}