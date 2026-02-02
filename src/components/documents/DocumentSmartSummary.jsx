import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader, BookOpen, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentSmartSummary({ document }) {
  const [summary, setSummary] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [summaryType, setSummaryType] = useState('concise');
  const [copied, setCopied] = useState(false);

  const SUMMARY_TYPES = {
    concise: { label: 'Kurz (1-2 Sätze)', maxTokens: 100 },
    detailed: { label: 'Detailliert (3-4 Absätze)', maxTokens: 300 },
    executive: { label: 'Executive Summary', maxTokens: 400 }
  };

  const handleGenerateSummary = async () => {
    setIsGenerating(true);
    try {
      const promptMap = {
        concise: 'Fasse dieses Dokument in 1-2 prägnanten Sätzen zusammen.',
        detailed: 'Erstelle eine detaillierte Zusammenfassung (3-4 Absätze) mit Hauptpunkten, Kontext und Auswirkungen.',
        executive: 'Erstelle eine Executive Summary mit: Überblick, Schlüsselergebnisse, Risiken, Empfehlungen und nächste Schritte.'
      };

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `${promptMap[summaryType]}
        
        Dokumenttitel: "${document.title}"
        Beschreibung: ${document.description || 'Keine'}
        Typ: ${document.document_type || 'Unbekannt'}
        
        Gib auch die Lesedauer (in Minuten) und Top 3 Schlüsselwörter an.
        Format: JSON mit {summary, reading_time_minutes, key_words}`,
        response_json_schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            reading_time_minutes: { type: 'number' },
            key_words: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      setSummary(response);
      toast.success('Zusammenfassung erstellt');
    } catch (error) {
      console.error('Summary error:', error);
      toast.error('Fehler beim Erstellen der Zusammenfassung');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopySummary = () => {
    if (summary?.summary) {
      navigator.clipboard.writeText(summary.summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('In Zwischenablage kopiert');
    }
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <BookOpen className="w-4 h-4" />
          Intelligente Zusammenfassung
        </CardTitle>
        <Button
          onClick={handleGenerateSummary}
          disabled={isGenerating}
          size="sm"
          className="gap-1"
        >
          {isGenerating ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              Erstellt...
            </>
          ) : (
            'Generieren'
          )}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary Type Selection */}
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(SUMMARY_TYPES).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setSummaryType(key)}
              className={`p-2 rounded border-2 text-xs text-center cursor-pointer transition ${
                summaryType === key
                  ? 'border-blue-500 bg-blue-50 text-blue-900 font-medium'
                  : 'border-gray-200 bg-white text-gray-700'
              }`}
            >
              {val.label}
            </button>
          ))}
        </div>

        {/* Summary Display */}
        {summary ? (
          <div className="space-y-3">
            {/* Summary Text */}
            <div className="p-3 bg-gray-50 rounded border border-gray-200">
              <p className="text-xs text-gray-800 leading-relaxed whitespace-pre-wrap">
                {summary.summary}
              </p>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 bg-blue-50 rounded">
                <p className="text-xs text-gray-600">Lesedauer</p>
                <p className="text-xs font-bold text-gray-900 mt-1">~{summary.reading_time_minutes} Min</p>
              </div>
              <div className="p-2 bg-purple-50 rounded">
                <p className="text-xs text-gray-600">Wörter</p>
                <p className="text-xs font-bold text-gray-900 mt-1">{summary.summary?.split(' ').length}</p>
              </div>
            </div>

            {/* Keywords */}
            {summary.key_words?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-700 mb-2">Schlüsselwörter</p>
                <div className="flex flex-wrap gap-1">
                  {summary.key_words.map((kw, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {kw}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Copy Button */}
            <Button
              onClick={handleCopySummary}
              variant="outline"
              className="w-full gap-1 text-xs"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Kopiert!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Zusammenfassung kopieren
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="text-center py-4 text-gray-500 text-xs">
            Wählen Sie einen Zusammenfassungstyp und klicken Sie auf "Generieren".
          </div>
        )}
      </CardContent>
    </Card>
  );
}