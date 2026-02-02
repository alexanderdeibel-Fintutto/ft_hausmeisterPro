import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, X, Loader, FileText } from 'lucide-react';

export default function DocumentMobileSearch({ documents = [], onSelectDocument }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(() => {
      const filtered = documents.filter(doc =>
        doc.title?.toLowerCase().includes(query.toLowerCase()) ||
        doc.description?.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered);
      setIsSearching(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, documents]);

  const handleSelectDocument = (doc) => {
    onSelectDocument(doc);
    setIsActive(false);
    setQuery('');
  };

  return (
    <div className="relative">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Dokumente suchen..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsActive(true)}
            className="pl-9 text-sm h-10"
          />
        </div>
        {query && (
          <Button
            onClick={() => {
              setQuery('');
              setResults([]);
            }}
            variant="ghost"
            size="sm"
            className="h-10 w-10 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Results Dropdown */}
      {isActive && (query || results.length > 0) && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          {isSearching ? (
            <div className="p-4 text-center text-gray-500 flex items-center justify-center gap-2">
              <Loader className="w-4 h-4 animate-spin" />
              <span className="text-xs">Wird gesucht...</span>
            </div>
          ) : results.length > 0 ? (
            <div className="p-2 space-y-1">
              {results.map(doc => (
                <button
                  key={doc.id}
                  onClick={() => handleSelectDocument(doc)}
                  className="w-full text-left p-2 rounded hover:bg-gray-100 transition"
                >
                  <div className="flex items-start gap-2">
                    <FileText className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-gray-900 truncate">{doc.title}</p>
                      <p className="text-xs text-gray-500 line-clamp-1">{doc.description}</p>
                      <div className="mt-1">
                        <Badge variant="outline" className="text-xs">{doc.document_type}</Badge>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : query ? (
            <div className="p-4 text-center text-gray-500 text-xs">
              Keine Dokumente gefunden
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}