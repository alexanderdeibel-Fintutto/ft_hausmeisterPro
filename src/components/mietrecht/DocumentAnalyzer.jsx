import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, Loader, AlertTriangle, CheckCircle, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAnalyzer() {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [docType, setDocType] = useState('generic');

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('docType', docType);

      // Create FormData and send to function
      const response = await fetch(
        `${import.meta.env.VITE_BASE44_API_URL || 'https://aaefocdqgdgexkcrjhks.supabase.co'}/functions/v1/analyzeDocument`,
        {
          method: 'POST',
          body: formData,
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('base44_token') || ''}`
          }
        }
      );

      const data = await response.json();

      if (data.success) {
        setResult(data);
        toast.success('Dokument analysiert');
      } else {
        toast.error('Fehler bei der Analyse');
      }
    } catch (err) {
      toast.error('Fehler beim Hochladen');
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            Dokument-Analyse
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Document Type Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dokumenttyp
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              disabled={analyzing}
            >
              <option value="generic">Allgemeines Dokument</option>
              <option value="mietvertrag">Mietvertrag</option>
              <option value="nebenkostenabrechnung">Nebenkosten-Abrechnung</option>
              <option value="mahnung">Mahnung</option>
              <option value="rechnung">Rechnung</option>
            </select>
          </div>

          {/* File Upload */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
            <input
              type="file"
              id="fileInput"
              onChange={handleFileUpload}
              disabled={analyzing}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              className="hidden"
            />
            <label
              htmlFor="fileInput"
              className="cursor-pointer flex flex-col items-center gap-2"
            >
              {analyzing ? (
                <>
                  <Loader className="w-8 h-8 text-blue-600 animate-spin" />
                  <span className="text-sm text-gray-600">Wird analysiert...</span>
                </>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">
                    PDF, Word oder Bild hochladen
                  </span>
                  <span className="text-xs text-gray-500">
                    oder hier klicken zum Auswählen
                  </span>
                </>
              )}
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Analysis */}
          {result.analysis && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Analyse</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {result.analysis.summary && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-900">{result.analysis.summary}</p>
                  </div>
                )}

                {result.analysis.key_points?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">
                      📌 Wichtige Punkte
                    </h4>
                    <ul className="space-y-1">
                      {result.analysis.key_points.map((point, idx) => (
                        <li key={idx} className="flex gap-2 text-sm text-gray-700">
                          <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.analysis.concerns?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-red-900 mb-2">
                      ⚠️ Bedenken
                    </h4>
                    <ul className="space-y-1">
                      {result.analysis.concerns.map((concern, idx) => (
                        <li key={idx} className="flex gap-2 text-sm text-red-700 bg-red-50 p-2 rounded">
                          <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                          {concern}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.analysis.recommendations?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">
                      💡 Empfehlungen
                    </h4>
                    <ul className="space-y-1">
                      {result.analysis.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex gap-2 text-sm text-gray-700">
                          <span>→</span>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Extracted Data */}
          {result.extracted_data && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Extrahierte Daten</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {result.extracted_data.dates?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-900 mb-2">📅 Termine</h4>
                    <div className="space-y-1">
                      {result.extracted_data.dates.map((d, idx) => (
                        <div key={idx} className="text-sm text-gray-700">
                          <span className="font-medium">{d.label}:</span> {d.date}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.extracted_data.amounts?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-900 mb-2">💰 Beträge</h4>
                    <div className="space-y-1">
                      {result.extracted_data.amounts.map((a, idx) => (
                        <div key={idx} className="text-sm text-gray-700">
                          <span className="font-medium">{a.label}:</span> {a.amount} {a.currency}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.extracted_data.parties?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-900 mb-2">👥 Parteien</h4>
                    <div className="space-y-1">
                      {result.extracted_data.parties.map((p, idx) => (
                        <div key={idx} className="text-sm text-gray-700">• {p}</div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}