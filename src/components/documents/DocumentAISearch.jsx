import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Loader, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAISearch({ documents = [], onSelectDocument }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchMode, setSearchMode] = useState('semantic');

  const handleSemanticSearch = async () => {
    if (!query.trim()) {
      toast.error('Suchbegriff erforderlich');
      return;
    }

    setIsSearching(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Ich habe ${documents.length} Dokumente und suche nach: "${query}"
        
        Dokumente:
        ${documents.map((doc, idx) => `
          ${idx + 1}. Titel: ${doc.title}
          Beschreibung: ${doc.description || 'Keine'}
          Typ: ${doc.document_type || 'Unbekannt'}
          Tags: ${doc.tags?.join(', ') || 'Keine'}
        `).join('\n')}
        
        Finde die relevantesten Dokumente für diese Suche.
        Gib die Indizes (1-basiert) der Top 5 Ergebnisse mit Relevanzscore (0-100) und Begründung zurück.
        Format: JSON-Array mit {index, score, reason}`,
        response_json_schema: {
          type: 'object',
          properties: {
            search_results: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  index: { type: 'number' },
                  score: { type: 'number' },
                  reason: { type: 'string' }
                }
              }
            }
          }
        }
      });

      const mappedResults = response.search_results
        ?.map(r => ({
          ...r,
          document: documents[r.index - 1]
        }))
        .filter(r => r.document)
        .sort((a, b) => b.score - a.score);

      setResults(mappedResults || []);
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Fehler bei der Suche');
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSemanticSearch();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Search className="w-4 h-4" />
          Intelligente Dokumentensuche
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search Input */}
        <div className="flex gap-2">
          <Input
            placeholder="Suche nach Inhalten, Themen, Schlüsselwörter..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            className="text-sm"
          />
          <Button
            onClick={handleSemanticSearch}
            disabled={isSearching}
            className="gap-1"
          >
            {isSearching ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* Results */}
        {results.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs text-gray-600">{results.length} Ergebnisse gefunden</p>
            {results.map((result, idx) => (
              <div
                key={idx}
                className="p-3 border border-gray-200 rounded hover:border-blue-300 cursor-pointer transition"
                onClick={() => onSelectDocument && onSelectDocument(result.document)}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-gray-900">{result.document.title}</h4>
                    <p className="text-xs text-gray-600 mt-1">{result.document.description}</p>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800 text-xs whitespace-nowrap">
                    {result.score}%
                  </Badge>
                </div>
                <p className="text-xs text-gray-700 bg-gray-50 p-2 rounded">
                  <strong>Match:</strong> {result.reason}
                </p>
                {result.document.tags?.length > 0 && (
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {result.document.tags.slice(0, 3).map((tag, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : query && !isSearching ? (
          <div className="p-4 bg-yellow-50 rounded border border-yellow-200 text-xs text-yellow-800 flex gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p>Keine Ergebnisse gefunden. Versuchen Sie mit anderen Suchbegriffen.</p>
          </div>
        ) : (
          <div className="text-center py-4 text-gray-500 text-xs">
            Geben Sie einen Suchbegriff ein und drücken Sie Enter.
          </div>
        )}
      </CardContent>
    </Card>
  );
}