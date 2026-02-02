import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, X, Filter } from 'lucide-react';

export default function DocumentSearch({ onSearch, documentTypes = [], onReset }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [dateRange, setDateRange] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = () => {
    onSearch({ query, type: type !== 'all' ? type : null, dateRange });
  };

  const handleReset = () => {
    setQuery('');
    setType('all');
    setDateRange('all');
    onReset?.();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Dokumente durchsuchen..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="pl-10"
          />
        </div>
        <Button onClick={handleSearch} size="sm" className="gap-2">
          <Search className="w-4 h-4" />
          Suchen
        </Button>
        {(query || type !== 'all' || dateRange !== 'all') && (
          <Button onClick={handleReset} variant="outline" size="sm">
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {showFilters && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t">
          <Select value={type} onValueChange={setType}>
            <SelectTrigger>
              <SelectValue placeholder="Dokumenttyp" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle Typen</SelectItem>
              {documentTypes.map(dt => (
                <SelectItem key={dt} value={dt}>
                  {dt.charAt(0).toUpperCase() + dt.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger>
              <SelectValue placeholder="Zeitraum" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle</SelectItem>
              <SelectItem value="week">Diese Woche</SelectItem>
              <SelectItem value="month">Diesen Monat</SelectItem>
              <SelectItem value="year">Dieses Jahr</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <Button
        onClick={() => setShowFilters(!showFilters)}
        variant="ghost"
        size="sm"
        className="gap-2 text-gray-600"
      >
        <Filter className="w-4 h-4" />
        {showFilters ? 'Filter ausblenden' : 'Filter anzeigen'}
      </Button>
    </div>
  );
}