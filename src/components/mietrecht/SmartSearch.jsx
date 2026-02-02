import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Loader, MessageCircle, TrendingUp, Filter, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function SmartSearch() {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    topic: '',
    tags: [],
    favoritesOnly: false,
    dateFrom: '',
    dateTo: ''
  });
  const [allTopics, setAllTopics] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const searchInputRef = useRef(null);

  useEffect(() => {
    loadFilterOptions();
  }, []);

  const loadFilterOptions = async () => {
    try {
      const user = await base44.auth.me();
      const convs = await base44.entities.MietrechtConversation.filter({
        user_id: user.id,
        is_archived: false
      }, '-created_date', 1000);

      const topics = new Set();
      const tags = new Set();

      convs.forEach(c => {
        if (c.topic) topics.add(c.topic);
        if (c.tags) c.tags.forEach(tag => tags.add(tag));
      });

      setAllTopics(Array.from(topics).sort());
      setAllTags(Array.from(tags).sort());
    } catch (err) {
      console.error('Error loading filter options:', err);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setSearching(true);
    try {
      const response = await base44.functions.invoke('smartSearch', {
        query,
        filters
      });

      if (response.data.success) {
        setResults(response.data);
      } else {
        toast.error('Suche fehlgeschlagen');
      }
    } catch (err) {
      console.error('Error:', err);
      toast.error('Fehler bei der Suche');
    } finally {
      setSearching(false);
    }
  };

  const toggleTag = (tag) => {
    setFilters(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const clearFilters = () => {
    setFilters({
      topic: '',
      tags: [],
      favoritesOnly: false,
      dateFrom: '',
      dateTo: ''
    });
  };

  const hasActiveFilters = 
    filters.topic || 
    filters.tags.length > 0 || 
    filters.favoritesOnly || 
    filters.dateFrom || 
    filters.dateTo;

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <form onSubmit={handleSearch} className="space-y-4">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <Input
              ref={searchInputRef}
              type="text"
              placeholder="Konversationen durchsuchen..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10"
              disabled={searching}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setShowFilters(!showFilters)}
            className={showFilters ? 'bg-blue-50 border-blue-200' : ''}
          >
            <Filter className="w-4 h-4" />
          </Button>
          <Button type="submit" disabled={searching || !query.trim()}>
            {searching ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* Filters */}
        {showFilters && (
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Thema
                </label>
                <select
                  value={filters.topic}
                  onChange={(e) => setFilters(prev => ({ ...prev, topic: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="">Alle Themen</option>
                  {allTopics.map(topic => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>

              {allTags.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {allTags.map(tag => (
                      <Badge
                        key={tag}
                        variant={filters.tags.includes(tag) ? 'default' : 'outline'}
                        className="cursor-pointer"
                        onClick={() => toggleTag(tag)}
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Von
                  </label>
                  <Input
                    type="date"
                    value={filters.dateFrom}
                    onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bis
                  </label>
                  <Input
                    type="date"
                    value={filters.dateTo}
                    onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.favoritesOnly}
                  onChange={(e) => setFilters(prev => ({ ...prev, favoritesOnly: e.target.checked }))}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-gray-700">Nur Favoriten</span>
              </label>

              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="w-full"
                >
                  <X className="w-3 h-3 mr-2" />
                  Filter zurücksetzen
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </form>

      {/* Results */}
      {results && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <TrendingUp className="w-4 h-4" />
            {results.resultCount} Ergebnis{results.resultCount !== 1 ? 'se' : ''} gefunden
          </div>

          {/* Main Results */}
          {results.results.length > 0 ? (
            <div className="space-y-3">
              {results.results.map((conv) => (
                <Link
                  key={conv.id}
                  to={createPageUrl(`MietrechtConversationDetail?id=${conv.id}`)}
                >
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-indigo-600 hover:underline">
                          {conv.title}
                        </h3>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">
                          Relevanz: {Math.round(conv.score)}%
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">
                        {format(new Date(conv.created_date), 'PPp', { locale: de })}
                      </p>
                      {conv.tags && conv.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {conv.tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">Keine Konversationen gefunden</p>
              </CardContent>
            </Card>
          )}

          {/* Suggested Conversations */}
          {results.suggestedConversations && results.suggestedConversations.length > 0 && (
            <Card className="bg-amber-50 border-amber-200">
              <CardHeader>
                <CardTitle className="text-sm text-amber-900">
                  💡 Ähnliche Konversationen
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {results.suggestedConversations.map(conv => (
                  <Link
                    key={conv.id}
                    to={createPageUrl(`MietrechtConversationDetail?id=${conv.id}`)}
                    className="block p-2 hover:bg-amber-100 rounded transition-colors text-sm text-amber-900 hover:underline"
                  >
                    → {conv.title}
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}