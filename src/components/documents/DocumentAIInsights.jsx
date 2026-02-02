import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Brain, Loader, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAIInsights({ document, documents = [] }) {
  const [insights, setInsights] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerateInsights = async () => {
    setIsLoading(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Analysiere dieses Dokument "${document?.title}" im Kontext von ${documents.length} anderen Dokumenten. Gib mir 3-5 intelligente Insights zum Dokumentenmanagement im JSON-Format.`,
        response_json_schema: {
          type: 'object',
          properties: {
            insights: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string' },
                  impact: { type: 'string' }
                }
              }
            }
          }
        }
      });

      setInsights(result?.insights || []);
      toast.success('Insights generiert');
    } catch (error) {
      toast.error('Insights-Fehler');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Brain className="w-4 h-4" />
          KI-Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!insights ? (
          <Button
            onClick={handleGenerateInsights}
            disabled={isLoading}
            className="w-full gap-2"
          >
            {isLoading ? (
              <>
                <Loader className="w-3 h-3 animate-spin" />
                Wird generiert...
              </>
            ) : (
              <>
                <Brain className="w-3 h-3" />
                Insights generieren
              </>
            )}
          </Button>
        ) : (
          <div className="space-y-2">
            {insights.map((insight, idx) => (
              <div key={idx} className="p-2 bg-purple-50 border border-purple-200 rounded text-xs">
                <div className="flex items-start justify-between mb-1">
                  <p className="font-bold text-gray-900">{insight.title}</p>
                  <Badge className="bg-purple-100 text-purple-800 text-xs">
                    <TrendingUp className="w-2 h-2 mr-1" />
                    {insight.impact}
                  </Badge>
                </div>
                <p className="text-gray-600">{insight.description}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}