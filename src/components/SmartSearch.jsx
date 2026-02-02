import React, { useState } from 'react';
import { Search, Loader } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function SmartSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const handleSearch = async (searchQuery) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setSearching(true);
    setShowResults(true);

    try {
      const response = await base44.functions.invoke('globalSearch', {
        query: searchQuery
      });

      setResults(response.data.results || []);
    } catch (err) {
      toast.error('Suche fehlgeschlagen');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
        <Input
          type="text"
          placeholder="Durchsuche Fälle, Dokumente, Notizen..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            handleSearch(e.target.value);
          }}
          className="pl-10 w-full"
        />
      </div>

      {showResults && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          {searching && (
            <div className="p-4 flex items-center gap-2 text-gray-600">
              <Loader className="w-4 h-4 animate-spin" />
              Suche läuft...
            </div>
          )}

          {!searching && results.length === 0 && query && (
            <div className="p-4 text-gray-500 text-sm">
              Keine Ergebnisse für "{query}"
            </div>
          )}

          {!searching && results.length > 0 && (
            <div className="divide-y">
              {results.map((result, i) => (
                <a
                  key={i}
                  href={result.url || '#'}
                  className="block p-3 hover:bg-gray-50 transition-colors"
                >
                  <p className="font-medium text-gray-900 text-sm">{result.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{result.type}</p>
                  {result.preview && (
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">{result.preview}</p>
                  )}
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}