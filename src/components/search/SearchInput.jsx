import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Search, X, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SearchInput({
  onSearch = null,
  onSuggestionsChange = null,
  placeholder = 'Suchen...',
  suggestions = [],
  recentSearches = []
}) {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);

  useEffect(() => {
    if (query.length < 2) {
      setFilteredSuggestions([]);
      return;
    }

    const filtered = suggestions.filter(s =>
      s.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 8);

    setFilteredSuggestions(filtered);
    onSuggestionsChange?.(filtered);
  }, [query, suggestions, onSuggestionsChange]);

  const handleSelect = (suggestion) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    onSearch?.(suggestion);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setShowSuggestions(false);
      onSearch?.(query);
    }
  };

  return (
    <div className="relative w-full">
      <form onSubmit={handleSubmit} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          className="pl-10 pr-10"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </form>

      {/* Suggestions Dropdown */}
      {showSuggestions && (filteredSuggestions.length > 0 || recentSearches.length > 0) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-40">
          {/* Recent Searches */}
          {query.length === 0 && recentSearches.length > 0 && (
            <>
              <div className="px-4 py-2 text-xs font-semibold text-gray-600 border-b">
                Letzte Suchen
              </div>
              {recentSearches.slice(0, 5).map((search, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelect(search)}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm"
                >
                  <Clock className="w-4 h-4 text-gray-400" />
                  {search}
                </button>
              ))}
            </>
          )}

          {/* Filtered Suggestions */}
          {filteredSuggestions.length > 0 && (
            <>
              <div className="px-4 py-2 text-xs font-semibold text-gray-600 border-b">
                Vorschläge
              </div>
              {filteredSuggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelect(suggestion)}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm"
                >
                  <Search className="w-4 h-4 text-gray-400" />
                  {suggestion}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}