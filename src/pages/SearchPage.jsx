import React, { useState, useEffect } from 'react';
import SearchInput from '@/components/search/SearchInput';
import AdvancedFilterPanel from '@/components/search/AdvancedFilterPanel';
import SearchResults from '@/components/search/SearchResults';
import SearchFacets from '@/components/search/SearchFacets';
import { base44 } from '@/api/base44Client';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [facets, setFacets] = useState([]);
  const [filters, setFilters] = useState({});
  const [selectedFacets, setSelectedFacets] = useState({});
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);

  useEffect(() => {
    // Load recent searches from localStorage
    const stored = localStorage.getItem('recentSearches');
    if (stored) {
      setRecentSearches(JSON.parse(stored));
    }
  }, []);

  const handleSearch = async (searchQuery) => {
    setQuery(searchQuery);
    setLoading(true);

    try {
      const { data } = await base44.functions.invoke('advancedSearch', {
        query: searchQuery,
        filters: { ...filters, ...selectedFacets }
      });

      setResults(data.results || []);
      setFacets(data.facets || []);

      // Save to recent searches
      const recent = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 10);
      localStorage.setItem('recentSearches', JSON.stringify(recent));
      setRecentSearches(recent);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFacetChange = (facetId, value) => {
    setSelectedFacets(prev => {
      const updated = { ...prev };
      if (!updated[facetId]) updated[facetId] = [];
      
      if (updated[facetId].includes(value)) {
        updated[facetId] = updated[facetId].filter(v => v !== value);
      } else {
        updated[facetId].push(value);
      }
      
      return updated;
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Suche</h1>
        <SearchInput
          placeholder="Aufgaben, Dokumente, Orte durchsuchen..."
          onSearch={handleSearch}
          recentSearches={recentSearches}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1">
          {facets.length > 0 && (
            <SearchFacets
              facets={facets}
              selectedFacets={selectedFacets}
              onFacetChange={handleFacetChange}
            />
          )}
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">
              {query ? `Ergebnisse für "${query}"` : 'Geben Sie einen Suchbegriff ein'}
            </h2>
            {results.length > 0 && (
              <span className="text-sm text-gray-600">
                {results.length} Ergebnis{results.length !== 1 ? 'se' : ''}
              </span>
            )}
          </div>

          <SearchResults
            results={results}
            query={query}
            loading={loading}
            onResultClick={(result) => {
              if (result.link) {
                window.location.href = result.link;
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}