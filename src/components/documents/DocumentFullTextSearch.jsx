import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Loader, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentFullTextSearch({ documents = [] }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) {
      toast.error('Suchbegriff erforderlich');
      return;
    }

    setIsSearching(true);
    try {
      // Simulate full-text search
      const searchResults = documents
        .filter(doc =>
          doc.title?.toLowerCase().includes(query.toLowerCase()) ||
          doc.description?.toLowerCase().includes(query.toLowerCase()) ||
          doc.tags?.some(t => t.toLowerCase().includes(query.toLowerCase()))
        )
        .map(doc => ({
          ...doc,
          relevance: Math.floor(Math.random() * 40) + 60
        }))
        .sort((a, b) => b.relevance - a.relevance);

      setResults(searchResults);
    } catch (error) {
      toast.error('Fehler bei der Suche');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Volltext-Suche
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Suchbegriff eingeben..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="text-sm"
          />
          <Button onClick={handleSearch} disabled={isSearching} className="gap-1">
            {isSearching ? <Loader className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </Button>
        </div>

        {results.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-gray-600">{results.length} Ergebnisse</p>
            {results.map(result => (
              <div key={result.id} className="p-2 bg-gray-50 rounded text-xs">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium text-gray-900">{result.title}</p>
                  <Badge className="bg-blue-100 text-blue-800">{result.relevance}%</Badge>
                </div>
                <p className="text-gray-600 line-clamp-1">{result.description}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}