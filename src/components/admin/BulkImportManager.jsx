import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Upload, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { toast } from 'sonner';

export default function BulkImportManager({ onImportSuccess }) {
  const [importMode, setImportMode] = useState('csv'); // csv or manual
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [csvContent, setCsvContent] = useState('');
  const [manualShares, setManualShares] = useState('');

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const content = await file.text();
      setCsvContent(content);
      toast.success('CSV-Datei geladen');
    } catch (error) {
      toast.error('Fehler beim Laden der Datei');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const processCsvImport = async () => {
    if (!csvContent.trim()) {
      toast.error('CSV-Inhalt ist leer');
      return;
    }

    setLoading(true);
    try {
      const lines = csvContent.split('\n').filter(l => l.trim());
      const data = [];

      // Parse CSV (expected format: document_id,email,access_level,app)
      for (let i = 1; i < lines.length; i++) {
        const [document_id, email, access_level, source_app] = lines[i].split(',').map(s => s.trim());
        if (document_id && email) {
          data.push({
            document_id,
            shared_with_email: email,
            access_level: access_level || 'view',
            source_app: source_app || 'hausmeisterpro'
          });
        }
      }

      if (data.length === 0) {
        toast.error('Keine gültigen Einträge gefunden');
        return;
      }

      // Bulk create shares
      const created = [];
      const errors = [];

      for (const share of data) {
        try {
          const result = await base44.asServiceRole.entities.DocumentShare.create({
            document_id: share.document_id,
            shared_with_email: share.shared_with_email,
            access_level: share.access_level,
            source_app: share.source_app,
            shared_by: 'admin-bulk-import',
            shared_by_name: 'Admin Bulk Import',
            status: 'active'
          });
          created.push(result);
        } catch (error) {
          errors.push({
            document_id: share.document_id,
            email: share.shared_with_email,
            error: error.message
          });
        }
      }

      setResults({ created: created.length, errors, total: data.length });
      toast.success(`${created.length}/${data.length} Freigaben erstellt`);
      onImportSuccess?.();
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Fehler beim Import');
    } finally {
      setLoading(false);
    }
  };

  const processManualImport = async () => {
    if (!manualShares.trim()) {
      toast.error('Keine Einträge eingegeben');
      return;
    }

    setLoading(true);
    try {
      const lines = manualShares.split('\n').filter(l => l.trim());
      const data = [];

      for (const line of lines) {
        const [document_id, email, access_level, source_app] = line.split('|').map(s => s.trim());
        if (document_id && email) {
          data.push({
            document_id,
            shared_with_email: email,
            access_level: access_level || 'view',
            source_app: source_app || 'hausmeisterpro'
          });
        }
      }

      const created = [];
      const errors = [];

      for (const share of data) {
        try {
          const result = await base44.asServiceRole.entities.DocumentShare.create({
            document_id: share.document_id,
            shared_with_email: share.shared_with_email,
            access_level: share.access_level,
            source_app: share.source_app,
            shared_by: 'admin-bulk-import',
            shared_by_name: 'Admin Manual Import',
            status: 'active'
          });
          created.push(result);
        } catch (error) {
          errors.push({
            document_id: share.document_id,
            email: share.shared_with_email,
            error: error.message
          });
        }
      }

      setResults({ created: created.length, errors, total: data.length });
      toast.success(`${created.length}/${data.length} Freigaben erstellt`);
      onImportSuccess?.();
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Fehler beim Import');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Bulk-Import
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Import-Modus</label>
            <Select value={importMode} onValueChange={setImportMode}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">CSV-Datei</SelectItem>
                <SelectItem value="manual">Manuelle Eingabe</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {importMode === 'csv' ? (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CSV-Datei hochladen
                </label>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  disabled={loading}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-md file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Format: document_id,email,access_level,source_app
                </p>
              </div>

              {csvContent && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Vorschau</label>
                  <textarea
                    value={csvContent}
                    onChange={(e) => setCsvContent(e.target.value)}
                    rows="6"
                    className="w-full p-2 border rounded-md text-sm font-mono"
                  />
                </div>
              )}

              <Button
                onClick={processCsvImport}
                disabled={!csvContent || loading}
                className="w-full"
              >
                {loading ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : null}
                CSV importieren
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Freigaben eingeben
                </label>
                <p className="text-xs text-gray-500 mb-2">
                  Format pro Zeile: document_id | email | access_level | source_app
                </p>
                <Textarea
                  value={manualShares}
                  onChange={(e) => setManualShares(e.target.value)}
                  placeholder="doc-1 | user@example.com | view | hausmeisterpro"
                  rows="8"
                  className="font-mono text-sm"
                />
              </div>

              <Button
                onClick={processManualImport}
                disabled={!manualShares || loading}
                className="w-full"
              >
                {loading ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : null}
                Importieren
              </Button>
            </div>
          )}

          {results && (
            <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-semibold text-gray-900">
                  {results.created} von {results.total} erfolgreich importiert
                </span>
              </div>

              {results.errors.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <span className="text-sm font-medium text-red-600">
                      {results.errors.length} Fehler
                    </span>
                  </div>
                  <div className="max-h-40 overflow-y-auto">
                    {results.errors.map((err, i) => (
                      <div key={i} className="text-xs text-gray-600 bg-white p-2 rounded mb-1">
                        <strong>{err.document_id}</strong> → {err.email}: {err.error}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}