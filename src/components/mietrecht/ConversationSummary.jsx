import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader, Zap, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function ConversationSummary({ conversationId }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const generateSummary = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('generateConversationSummary', {
        conversation_id: conversationId
      });

      if (response.summary) {
        setSummary(response.summary);
        setExpanded(true);
        toast.success('Zusammenfassung generiert');
      }
    } catch (err) {
      toast.error('Fehler beim Generieren der Zusammenfassung');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!summary) {
    return (
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-600" />
            Konversations-Zusammenfassung
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-4">
            Lasse eine KI-Zusammenfassung dieser Konversation generieren.
          </p>
          <Button 
            onClick={generateSummary}
            disabled={loading}
            className="bg-amber-600 hover:bg-amber-700"
          >
            {loading ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Wird generiert...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Zusammenfassung generieren
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-6 border-amber-200 bg-amber-50">
      <CardHeader 
        className="cursor-pointer hover:bg-amber-100 rounded-t-xl transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <CardTitle className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-600" />
            Zusammenfassung
          </div>
          <span className="text-sm text-gray-600">
            {expanded ? '▼' : '▶'}
          </span>
        </CardTitle>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-4 pt-4">
          {/* Executive Summary */}
          <div className="p-3 bg-white rounded-lg border border-amber-200">
            <p className="text-sm font-medium text-gray-900">{summary.executive_summary}</p>
          </div>

          {/* Key Points */}
          {summary.key_points?.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">📌 Wichtige Punkte</h4>
              <ul className="space-y-2">
                {summary.key_points.map((point, idx) => (
                  <li key={idx} className="flex gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Legal Risks */}
          {summary.legal_risks?.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-red-900 mb-2">⚠️ Rechtliche Risiken</h4>
              <ul className="space-y-2">
                {summary.legal_risks.map((risk, idx) => (
                  <li key={idx} className="flex gap-2 text-sm text-red-700 bg-red-50 p-2 rounded">
                    <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Items */}
          {summary.action_items?.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">✓ Maßnahmen</h4>
              <ul className="space-y-2">
                {summary.action_items.map((item, idx) => (
                  <li key={idx} className="flex gap-2 text-sm text-gray-700 bg-blue-50 p-2 rounded">
                    <ArrowRight className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Next Steps */}
          {summary.next_steps && (
            <div className="p-3 bg-white border border-gray-200 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">Nächste Schritte:</p>
              <p className="text-sm text-gray-900">{summary.next_steps}</p>
            </div>
          )}

          <Button 
            onClick={generateSummary}
            variant="outline"
            size="sm"
            className="w-full mt-4"
            disabled={loading}
          >
            {loading ? 'Wird aktualisiert...' : 'Zusammenfassung aktualisieren'}
          </Button>
        </CardContent>
      )}
    </Card>
  );
}