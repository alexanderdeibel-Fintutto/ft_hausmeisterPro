import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, Loader } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function MobileDocumentSearch({ onSelectDocument }) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [filters, setFilters] = useState({ type: 'all', status: 'all' });

  const handleSearch = async (e) => {
    const value = e.target.value;
    setQuery(value);

    if (!value.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    await new Promise(resolve => setTimeout(resolve, 300));

    setResults([
      { id: 1, title: 'Contract 2026', type: 'pdf', match: 98 },
      { id: 2, title: 'Invoice Contract', type: 'docx', match: 89 },
      { id: 3, title: 'Legal Contract Draft', type: 'pdf', match: 76 }
    ]);
    setIsSearching(false);
  };

  return (
    <div className="space-y-3">
      {/* Search Input */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Suchen..."
            value={query}
            onChange={handleSearch}
            className="pl-8 text-xs"
          />
        </div>
        <Button size="sm" variant="outline" className="gap-1">
          <Filter className="w-3 h-3" />
        </Button>
      </div>

      {/* Results */}
      {isSearching && (
        <div className="flex items-center justify-center py-6 text-gray-500">
          <Loader className="w-4 h-4 animate-spin mr-2" />
          Wird gesucht...
        </div>
      )}

      {!isSearching && results.length > 0 && (
        <div className="space-y-2">
          {results.map(result => (
            <button
              key={result.id}
              onClick={() => onSelectDocument?.(result)}
              className="w-full text-left p-2 bg-gray-50 rounded hover:bg-gray-100 transition text-xs"
            >
              <div className="flex items-start justify-between mb-1">
                <p className="font-medium text-gray-900 truncate flex-1">{result.title}</p>
                <Badge className="bg-blue-100 text-blue-800 text-xs">{result.match}%</Badge>
              </div>
              <Badge variant="outline" className="text-xs">{result.type}</Badge>
            </button>
          ))}
        </div>
      )}

      {!isSearching && query && results.length === 0 && (
        <p className="text-center text-gray-500 text-xs py-4">Keine Ergebnisse gefunden</p>
      )}
    </div>
  );
}