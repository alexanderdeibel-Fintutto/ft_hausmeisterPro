import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader, Zap, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAIContentAnalyzer({ document }) {
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Analysiere das Dokument "${document?.title}". Gib eine strukturierte Analyse mit: Hauptthema, Schlüsselwörter, Sentiment, Zielgruppe, Aktionsschritte. Format: JSON`,
        response_json_schema: {
          type: 'object',
          properties: {
            topic: { type: 'string' },
            keywords: { type: 'array', items: { type: 'string' } },
            sentiment: { type: 'string' },
            audience: { type: 'string' },
            actionItems: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      setAnalysis(result);
      toast.success('Analyse abgeschlossen');
    } catch (error) {
      toast.error('Analysefehler');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <BarChart3 className="w-4 h-4" />
          Content-Analyse
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!analysis ? (
          <Button
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="w-full gap-2"
          >
            {isAnalyzing ? (
              <>
                <Loader className="w-3 h-3 animate-spin" />
                Wird analysiert...
              </>
            ) : (
              <>
                <Zap className="w-3 h-3" />
                Analysieren
              </>
            )}
          </Button>
        ) : (
          <div className="space-y-2 text-xs">
            <div>
              <p className="font-bold text-gray-900">Thema:</p>
              <p className="text-gray-600">{analysis.topic}</p>
            </div>

            <div>
              <p className="font-bold text-gray-900">Schlüsselwörter:</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {analysis.keywords?.map(kw => (
                  <Badge key={kw} variant="secondary" className="text-xs">{kw}</Badge>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="font-bold text-gray-900">Sentiment:</p>
                <Badge className="mt-1 bg-blue-100 text-blue-800">{analysis.sentiment}</Badge>
              </div>
              <div>
                <p className="font-bold text-gray-900">Zielgruppe:</p>
                <p className="text-gray-600 text-xs mt-1">{analysis.audience}</p>
              </div>
            </div>

            {analysis.actionItems?.length > 0 && (
              <div>
                <p className="font-bold text-gray-900">Aktionsschritte:</p>
                <ul className="text-gray-600 mt-1 space-y-1">
                  {analysis.actionItems.map((item, idx) => (
                    <li key={idx} className="text-xs">• {item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}