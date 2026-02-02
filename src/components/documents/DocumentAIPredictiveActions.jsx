import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, CheckCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAIPredictiveActions({ document }) {
  const [suggestions, setSuggestions] = useState([
    { id: 1, action: 'Mit Maria teilen', confidence: 92, reason: 'Ähnliche Dokumente wurden geteilt' },
    { id: 2, action: 'Archivieren', confidence: 78, reason: 'Keine Zugriffe seit 45 Tagen' },
    { id: 3, action: 'Backup erstellen', confidence: 85, reason: 'Häufig heruntergeladen' },
    { id: 4, action: 'GDPR-Prüfung', confidence: 72, reason: 'Entält möglicherweise personale Daten' }
  ]);

  const handleAcceptAction = (id) => {
    setSuggestions(suggestions.filter(s => s.id !== id));
    toast.success('Aktion akzeptiert');
  };

  const handleDismiss = (id) => {
    setSuggestions(suggestions.filter(s => s.id !== id));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Lightbulb className="w-4 h-4" />
          KI-Vorschläge ({suggestions.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {suggestions.length > 0 ? (
          suggestions.map(suggestion => (
            <div key={suggestion.id} className="p-2 bg-blue-50 border border-blue-200 rounded text-xs">
              <div className="flex items-start justify-between mb-1">
                <p className="font-bold text-gray-900">{suggestion.action}</p>
                <Badge className="bg-blue-600 text-white">{suggestion.confidence}%</Badge>
              </div>
              <p className="text-gray-600 text-xs mb-2">{suggestion.reason}</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleAcceptAction(suggestion.id)}
                  size="sm"
                  className="flex-1 h-7 gap-1 text-xs"
                >
                  <CheckCircle className="w-3 h-3" />
                  Annehmen
                </Button>
                <Button
                  onClick={() => handleDismiss(suggestion.id)}
                  size="sm"
                  variant="outline"
                  className="flex-1 h-7 text-xs"
                >
                  Ablehnen
                </Button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500 text-xs py-3">Keine Vorschläge</p>
        )}
      </CardContent>
    </Card>
  );
}