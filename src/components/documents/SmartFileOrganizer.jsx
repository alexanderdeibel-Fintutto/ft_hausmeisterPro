import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Wand2, Loader } from 'lucide-react';
import { toast } from 'sonner';

export default function SmartFileOrganizer({ documents }) {
  const [selectedDocs, setSelectedDocs] = useState(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const [suggestions, setSuggestions] = useState(null);

  const handleSelectDoc = (docId) => {
    const newSelected = new Set(selectedDocs);
    if (newSelected.has(docId)) {
      newSelected.delete(docId);
    } else {
      newSelected.add(docId);
    }
    setSelectedDocs(newSelected);
  };

  const handleGenerateSuggestions = async () => {
    if (selectedDocs.size === 0) {
      toast.error('Wählen Sie mindestens ein Dokument aus');
      return;
    }

    setIsProcessing(true);
    try {
      const selectedDocuments = documents.filter(d => selectedDocs.has(d.id));
      const docInfo = selectedDocuments.map(d => ({
        title: d.title,
        description: d.description,
        type: d.document_type
      }));

      const suggestions = await base44.integrations.Core.InvokeLLM({
        prompt: `Analysiere diese Dokumente und schlage folgende Verbesserungen vor:
1. Bessere Kategorisierung (document_type)
2. Relevante Tags für automatische Organisation
3. Optimierte Titel und Beschreibungen

Dokumente:
${JSON.stringify(docInfo, null, 2)}

Antworte mit strukturiertem JSON:
{
  "documents": [
    {
      "originalTitle": "...",
      "suggestedType": "...",
      "suggestedTags": ["...", "..."],
      "suggestedTitle": "...",
      "suggestedDescription": "..."
    }
  ]
}`,
        response_json_schema: {
          type: 'object',
          properties: {
            documents: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  originalTitle: { type: 'string' },
                  suggestedType: { type: 'string' },
                  suggestedTags: { type: 'array', items: { type: 'string' } },
                  suggestedTitle: { type: 'string' },
                  suggestedDescription: { type: 'string' }
                }
              }
            }
          }
        }
      });

      setSuggestions(suggestions.documents);
      toast.success('Vorschläge generiert');
    } catch (error) {
      console.error('Suggestion error:', error);
      toast.error('Fehler beim Generieren von Vorschlägen');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplySuggestions = async () => {
    if (!suggestions) return;

    setIsProcessing(true);
    try {
      for (const suggestion of suggestions) {
        const doc = documents.find(d => d.title === suggestion.originalTitle);
        if (doc) {
          await base44.asServiceRole.entities.Document.update(doc.id, {
            title: suggestion.suggestedTitle,
            description: suggestion.suggestedDescription,
            document_type: suggestion.suggestedType,
            tags: suggestion.suggestedTags
          });
        }
      }

      toast.success('Änderungen angewendet');
      setSuggestions(null);
      setSelectedDocs(new Set());
    } catch (error) {
      toast.error('Fehler beim Anwenden der Änderungen');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Wand2 className="w-4 h-4" />
          Intelligente Dateiorganisation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!suggestions ? (
          <>
            {/* Document Selection */}
            <div className="max-h-48 overflow-y-auto space-y-1 border border-gray-200 rounded p-2">
              {documents.map(doc => (
                <label key={doc.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                  <Checkbox
                    checked={selectedDocs.has(doc.id)}
                    onChange={() => handleSelectDoc(doc.id)}
                  />
                  <span className="text-xs text-gray-700 flex-1 truncate">{doc.title}</span>
                </label>
              ))}
            </div>

            <Button
              onClick={handleGenerateSuggestions}
              disabled={isProcessing || selectedDocs.size === 0}
              className="w-full gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Analysiert...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  {selectedDocs.size} Dokument(e) analysieren
                </>
              )}
            </Button>
          </>
        ) : (
          <>
            {/* Suggestions Display */}
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {suggestions.map((suggestion, idx) => (
                <div key={idx} className="p-3 bg-gray-50 rounded border border-gray-200 space-y-2">
                  <div>
                    <p className="text-xs font-medium text-gray-700">Original: {suggestion.originalTitle}</p>
                    <p className="text-xs text-gray-600">→ {suggestion.suggestedTitle}</p>
                  </div>

                  <div className="text-xs">
                    <p className="text-gray-600 mb-1">Typ: <Badge className="text-xs">{suggestion.suggestedType}</Badge></p>
                    <p className="text-gray-600 flex flex-wrap gap-1">
                      Tags:
                      {suggestion.suggestedTags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                      ))}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleApplySuggestions}
                disabled={isProcessing}
                className="flex-1"
              >
                {isProcessing ? 'Wendet an...' : 'Anwenden'}
              </Button>
              <Button
                onClick={() => setSuggestions(null)}
                variant="outline"
                className="flex-1"
              >
                Ablehnen
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}