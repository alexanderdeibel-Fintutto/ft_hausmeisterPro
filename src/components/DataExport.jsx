import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Database } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function DataExport() {
  const [exporting, setExporting] = useState(false);

  const handleExport = async (format) => {
    setExporting(true);
    try {
      const response = await base44.functions.invoke('exportAllData', {
        format // 'json', 'csv', 'zip'
      });

      const blob = new Blob([response.data], {
        type: format === 'json' ? 'application/json' : format === 'csv' ? 'text/csv' : 'application/zip'
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mietrecht-export-${new Date().toISOString().split('T')[0]}.${format === 'zip' ? 'zip' : format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      toast.success('Daten exportiert!');
    } catch (err) {
      toast.error('Export fehlgeschlagen: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-600" />
          Daten exportieren (DSGVO)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-700">
          Exportiere all deine Daten in verschiedenen Formaten. Gemäß DSGVO kannst du jederzeit eine Kopie deiner Daten anfordern.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Button
            onClick={() => handleExport('json')}
            disabled={exporting}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            JSON
          </Button>
          <Button
            onClick={() => handleExport('csv')}
            disabled={exporting}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            CSV
          </Button>
          <Button
            onClick={() => handleExport('zip')}
            disabled={exporting}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            ZIP
          </Button>
        </div>

        <p className="text-xs text-gray-500">
          ⏱️ Export wird vorbereitet... Dies kann eine Minute dauern.
        </p>
      </CardContent>
    </Card>
  );
}