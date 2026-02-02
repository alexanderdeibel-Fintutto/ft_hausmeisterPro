import React, { useState } from 'react';
import { supabase } from '../services/supabase';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Upload, X } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentUploader({ taskId, buildingId, orgId, onUploadSuccess }) {
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('other');
  const [visibility, setVisibility] = useState('private');

  const handleFileSelect = (e) => {
    const selected = Array.from(e.target.files || []);
    setFiles([...files, ...selected]);
  };

  const handleRemoveFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!files.length || !title.trim()) {
      toast.error('Bitte Datei und Titel auswählen');
      return;
    }

    try {
      setUploading(true);

      for (const file of files) {
        // Upload file via Base44 integration
        const { file_url } = await base44.integrations.Core.UploadFile({ file });

        // Create document record
        const { error } = await supabase.from('documents').insert({
          org_id: orgId,
          task_id: taskId || null,
          building_id: buildingId || null,
          title: files.length > 1 ? `${title} - ${file.name}` : title,
          file_url,
          file_name: file.name,
          file_size: file.size,
          mime_type: file.type,
          document_type: docType,
          visibility,
          uploaded_by: (await supabase.auth.getSession()).data.session?.user?.id,
          uploaded_by_name: (await supabase.auth.getSession()).data.session?.user?.email
        });

        if (error) throw error;
      }

      toast.success(`${files.length} Dokument(e) hochgeladen`);
      setFiles([]);
      setTitle('');
      setDocType('other');
      onUploadSuccess?.();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Fehler beim Hochladen');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="p-4 bg-blue-50 border-blue-200">
      <div className="space-y-4">
        <input
          type="text"
          placeholder="Dokumenttitel"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />

        <div className="grid grid-cols-2 gap-2">
          <Select value={docType} onValueChange={setDocType}>
            <SelectTrigger className="text-sm">
              <SelectValue placeholder="Typ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="contract">Vertrag</SelectItem>
              <SelectItem value="inspection_report">Inspektionsbericht</SelectItem>
              <SelectItem value="invoice">Rechnung</SelectItem>
              <SelectItem value="maintenance_log">Wartungsprotokoll</SelectItem>
              <SelectItem value="receipt">Beleg</SelectItem>
              <SelectItem value="photo">Foto</SelectItem>
              <SelectItem value="certificate">Zertifikat</SelectItem>
              <SelectItem value="other">Sonstiges</SelectItem>
            </SelectContent>
          </Select>

          <Select value={visibility} onValueChange={setVisibility}>
            <SelectTrigger className="text-sm">
              <SelectValue placeholder="Sichtbarkeit" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="private">Privat</SelectItem>
              <SelectItem value="team">Team</SelectItem>
              <SelectItem value="public">Öffentlich</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* File Input */}
        <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-blue-300 rounded-lg cursor-pointer hover:bg-blue-100/50 transition">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <Upload className="w-6 h-6 text-blue-600 mb-2" />
            <p className="text-xs font-semibold text-gray-600">Dateien auswählen</p>
            <p className="text-xs text-gray-500">oder hierher ziehen</p>
          </div>
          <input
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.zip"
          />
        </label>

        {/* Selected Files */}
        {files.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-700">{files.length} Datei(en) ausgewählt:</p>
            {files.map((file, idx) => (
              <div key={idx} className="flex items-center justify-between bg-white p-2 rounded border border-gray-200 text-xs">
                <span className="truncate text-gray-700">{file.name}</span>
                <button
                  onClick={() => handleRemoveFile(idx)}
                  className="text-red-600 hover:text-red-800"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={handleUpload}
            disabled={!files.length || !title.trim() || uploading}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
            size="sm"
          >
            {uploading ? 'Wird hochgeladen...' : 'Hochladen'}
          </Button>
        </div>
      </div>
    </Card>
  );
}