import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader, Zap, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAIAnalysis({ document }) {
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyzeDocument = async () => {
    setIsAnalyzing(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Analysiere diesen Dokument "${document.title}":
        
        1. Hauptthemen und Schlüsselbegriffe
        2. Sentiment-Analyse (Positiv/Negativ/Neutral)
        3. Komplexitätslevel (Einfach/Mittel/Komplex)
        4. Zielgruppe
        5. Wichtige Erkenntnisse und Handlungspunkte
        6. Verwandte Dokumente/Themen
        7. Empfohlene nächste Schritte
        
        Format: JSON mit detaillierten Informationen`,
        response_json_schema: {
          type: 'object',
          properties: {
            key_topics: { type: 'array', items: { type: 'string' } },
            sentiment: { type: 'string' },
            complexity: { type: 'string' },
            target_audience: { type: 'string' },
            key_insights: { type: 'array', items: { type: 'string' } },
            action_items: { type: 'array', items: { type: 'string' } },
            related_topics: { type: 'array', items: { type: 'string' } },
            next_steps: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      setAnalysis(response);
      toast.success('Dokumentenanalyse abgeschlossen');
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error('Fehler bei der Analyse');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <Zap className="w-4 h-4" />
          AI-Dokumentenanalyse
        </CardTitle>
        <Button
          onClick={handleAnalyzeDocument}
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
            {/* Key Topics */}
            {analysis.key_topics?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-gray-900 mb-2">Hauptthemen</h4>
                <div className="flex flex-wrap gap-1">
                  {analysis.key_topics.map((topic, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {topic}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Metadata */}
            <div className="grid grid-cols-2 gap-2">
              {analysis.sentiment && (
                <div className="p-2 bg-blue-50 rounded">
                  <p className="text-xs text-gray-600">Sentiment</p>
                  <Badge className={`text-xs mt-1 ${
                    analysis.sentiment === 'Positiv' ? 'bg-green-100 text-green-800' :
                    analysis.sentiment === 'Negativ' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {analysis.sentiment}
                  </Badge>
                </div>
              )}
              {analysis.complexity && (
                <div className="p-2 bg-blue-50 rounded">
                  <p className="text-xs text-gray-600">Komplexität</p>
                  <Badge className="text-xs mt-1 bg-purple-100 text-purple-800">
                    {analysis.complexity}
                  </Badge>
                </div>
              )}
            </div>

            {/* Target Audience */}
            {analysis.target_audience && (
              <div className="p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-600">Zielgruppe</p>
                <p className="text-xs font-medium text-gray-900 mt-1">{analysis.target_audience}</p>
              </div>
            )}

            {/* Key Insights */}
            {analysis.key_insights?.length > 0 && (
              <div className="p-3 bg-green-50 rounded border border-green-200">
                <h4 className="text-xs font-bold text-green-900 mb-2 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  Wichtige Erkenntnisse
                </h4>
                <div className="space-y-1">
                  {analysis.key_insights.map((insight, idx) => (
                    <p key={idx} className="text-xs text-green-800">• {insight}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Action Items */}
            {analysis.action_items?.length > 0 && (
              <div className="p-3 bg-orange-50 rounded border border-orange-200">
                <h4 className="text-xs font-bold text-orange-900 mb-2">Handlungspunkte</h4>
                <div className="space-y-1">
                  {analysis.action_items.map((item, idx) => (
                    <p key={idx} className="text-xs text-orange-800">✓ {item}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Next Steps */}
            {analysis.next_steps?.length > 0 && (
              <div className="p-3 bg-blue-50 rounded border border-blue-200">
                <h4 className="text-xs font-bold text-blue-900 mb-2">Empfohlene nächste Schritte</h4>
                <ol className="space-y-1">
                  {analysis.next_steps.map((step, idx) => (
                    <p key={idx} className="text-xs text-blue-800">{idx + 1}. {step}</p>
                  ))}
                </ol>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4 text-gray-500 text-xs">
            Klicken Sie auf "Analysieren" für eine KI-gestützte Dokumentenanalyse.
          </div>
        )}
      </CardContent>
    </Card>
  );
}