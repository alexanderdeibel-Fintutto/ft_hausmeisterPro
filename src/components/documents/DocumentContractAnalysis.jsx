import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle, Loader, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentContractAnalysis({ document }) {
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyzeContract = async () => {
    if (!document?.file_url) {
      toast.error('Dokument erforderlich');
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Analysiere diesen Vertrag "${document.title}" und gib eine detaillierte Analyse:
        1. Vertragstyp
        2. Beteiligte Parteien
        3. Vertragsdauer und Kündigungsbedingungen
        4. Zahlungsbedingungen (falls vorhanden)
        5. Hauptliche Verpflichtungen
        6. Risikoanalyse (Kritische Punkte, Warnsignale)
        7. Fehlende Klauseln (z.B. Datenschutz, Haftung)
        8. Handlungsempfehlungen
        
        Format: JSON mit detaillierter Struktur`,
        response_json_schema: {
          type: 'object',
          properties: {
            contract_type: { type: 'string' },
            parties: { type: 'array', items: { type: 'string' } },
            duration: { type: 'string' },
            termination_clause: { type: 'string' },
            payment_terms: { type: 'string' },
            obligations: { type: 'array', items: { type: 'string' } },
            risks: { 
              type: 'array', 
              items: { 
                type: 'object',
                properties: { issue: { type: 'string' }, severity: { type: 'string' } }
              }
            },
            missing_clauses: { type: 'array', items: { type: 'string' } },
            recommendations: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      setAnalysis(response);
      toast.success('Vertragsanalyse abgeschlossen');
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error('Fehler bei der Vertragsanalyse');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getRiskColor = (severity) => {
    if (severity === 'high') return 'bg-red-100 text-red-800';
    if (severity === 'medium') return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Vertragsanalyse
        </CardTitle>
        <Button
          onClick={handleAnalyzeContract}
          disabled={isAnalyzing}
          size="sm"
          className="gap-1"
        >
          {isAnalyzing ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              Analysiert...
            </>
          ) : (
            'Analysieren'
          )}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {analysis ? (
          <div className="space-y-4">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-600">Vertragstyp</p>
                <p className="text-xs font-bold text-gray-900">{analysis.contract_type}</p>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-600">Dauer</p>
                <p className="text-xs font-bold text-gray-900">{analysis.duration}</p>
              </div>
            </div>

            {/* Parties */}
            {analysis.parties?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-gray-900 mb-2">Beteiligte Parteien</h4>
                <div className="space-y-1">
                  {analysis.parties.map((party, idx) => (
                    <p key={idx} className="text-xs text-gray-700">• {party}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Risks */}
            {analysis.risks?.length > 0 && (
              <div className="p-3 bg-red-50 rounded border border-red-200">
                <h4 className="text-xs font-bold text-red-900 mb-2 flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4" />
                  Identifizierte Risiken ({analysis.risks.length})
                </h4>
                <div className="space-y-1">
                  {analysis.risks.map((risk, idx) => (
                    <div key={idx} className="text-xs">
                      <Badge className={`text-xs mb-1 ${getRiskColor(risk.severity)}`}>
                        {risk.severity}
                      </Badge>
                      <p className="text-red-800">• {risk.issue}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Missing Clauses */}
            {analysis.missing_clauses?.length > 0 && (
              <div className="p-3 bg-yellow-50 rounded border border-yellow-200">
                <h4 className="text-xs font-bold text-yellow-900 mb-2">Fehlende Klauseln</h4>
                <div className="space-y-1">
                  {analysis.missing_clauses.map((clause, idx) => (
                    <p key={idx} className="text-xs text-yellow-800">• {clause}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {analysis.recommendations?.length > 0 && (
              <div className="p-3 bg-green-50 rounded border border-green-200">
                <h4 className="text-xs font-bold text-green-900 mb-2">Handlungsempfehlungen</h4>
                <div className="space-y-1">
                  {analysis.recommendations.map((rec, idx) => (
                    <p key={idx} className="text-xs text-green-800">• {rec}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4 text-gray-500 text-xs">
            Klicken Sie auf "Analysieren", um eine KI-gestützte Vertragsanalyse zu starten.
          </div>
        )}
      </CardContent>
    </Card>
  );
}