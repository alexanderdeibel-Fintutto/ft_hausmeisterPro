import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Download, Loader, FileJson, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentExport({ document }) {
  const [exportFormat, setExportFormat] = useState('pdf');
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [includeVersions, setIncludeVersions] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const EXPORT_FORMATS = {
    pdf: { label: 'PDF', icon: FileText },
    json: { label: 'JSON (mit Metadaten)', icon: FileJson },
    zip: { label: 'ZIP (Paket)', icon: Download }
  };

  const handleExport = async () => {
    if (!document?.file_url) {
      toast.error('Dokumentdatei erforderlich');
      return;
    }

    setIsExporting(true);
    try {
      let exportData = {
        title: document.title,
        description: document.description,
        file_url: document.file_url,
        mime_type: document.mime_type,
        created_date: document.created_date,
        updated_date: document.updated_date
      };

      if (includeMetadata && document.metadata) {
        exportData.metadata = document.metadata;
      }

      if (includeVersions && document.versions) {
        exportData.versions = document.versions;
      }

      if (exportFormat === 'json') {
        const jsonString = JSON.stringify(exportData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        downloadFile(blob, `${document.title}.json`);
      } else if (exportFormat === 'pdf') {
        window.open(document.file_url);
        toast.success('PDF wird heruntergeladen');
      } else if (exportFormat === 'zip') {
        toast.info('ZIP-Export kommt bald');
      }
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Fehler beim Export');
    } finally {
      setIsExporting(false);
    }
  };

  const downloadFile = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Format Selection */}
        <div>
          <label className="text-xs font-medium text-gray-700">Exportformat</label>
          <Select value={exportFormat} onValueChange={setExportFormat}>
            <SelectTrigger className="text-sm mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(EXPORT_FORMATS).map(([key, { label }]) => (
                <SelectItem key={key} value={key}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Options */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={includeMetadata}
              onChange={(checked) => setIncludeMetadata(checked)}
            />
            <span className="text-xs text-gray-700">Metadaten einschließen</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={includeVersions}
              onChange={(checked) => setIncludeVersions(checked)}
              disabled={!document?.versions?.length}
            />
            <span className="text-xs text-gray-700">Versionsverlauf einschließen</span>
          </label>
        </div>

        {/* Export Button */}
        <Button
          onClick={handleExport}
          disabled={isExporting}
          className="w-full gap-2"
        >
          {isExporting ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              Wird exportiert...
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Exportieren
            </>
          )}
        </Button>

        <div className="p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p><strong>Info:</strong> Exports sind sofort zum Download verfügbar.</p>
        </div>
      </CardContent>
    </Card>
  );
}