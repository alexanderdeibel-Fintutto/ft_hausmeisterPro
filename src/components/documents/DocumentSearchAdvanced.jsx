import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, X, Filter } from 'lucide-react';

export default function DocumentSearchAdvanced({ onSearch }) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({
    documentType: 'all',
    dateRange: 'all',
    owner: 'all',
    tag: '',
    sortBy: 'recent'
  });
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSearch = () => {
    onSearch({ query, filters });
  };

  const handleReset = () => {
    setQuery('');
    setFilters({
      documentType: 'all',
      dateRange: 'all',
      owner: 'all',
      tag: '',
      sortBy: 'recent'
    });
    onSearch({ query: '', filters: {} });
  };

  const activeFilters = Object.entries(filters).filter(([_, v]) => v && v !== 'all').length;

  return (
    <div className="space-y-3">
      {/* Main Search */}
      <div className="flex gap-2">
        <div className="flex-1 flex gap-2">
          <Input
            placeholder="Dokumenttitel, Beschreibung, Tag..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="text-sm"
          />
          <Button onClick={handleSearch} size="sm" className="gap-1">
            <Search className="w-4 h-4" />
          </Button>
        </div>
        <Button
          onClick={() => setShowAdvanced(!showAdvanced)}
          variant="outline"
          size="sm"
          className="gap-1"
        >
          <Filter className="w-4 h-4" />
          {activeFilters > 0 && <Badge className="text-xs">{activeFilters}</Badge>}
        </Button>
      </div>

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="p-4 bg-gray-50 rounded border space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-700">Dokumenttyp</label>
              <Select value={filters.documentType} onValueChange={(v) => setFilters({ ...filters, documentType: v })}>
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle</SelectItem>
                  <SelectItem value="contract">Vertrag</SelectItem>
                  <SelectItem value="invoice">Rechnung</SelectItem>
                  <SelectItem value="report">Bericht</SelectItem>
                  <SelectItem value="photo">Foto</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-700">Zeitraum</label>
              <Select value={filters.dateRange} onValueChange={(v) => setFilters({ ...filters, dateRange: v })}>
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle</SelectItem>
                  <SelectItem value="today">Heute</SelectItem>
                  <SelectItem value="week">Diese Woche</SelectItem>
                  <SelectItem value="month">Dieser Monat</SelectItem>
                  <SelectItem value="year">Dieses Jahr</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-700">Sortierung</label>
              <Select value={filters.sortBy} onValueChange={(v) => setFilters({ ...filters, sortBy: v })}>
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Neuer</SelectItem>
                  <SelectItem value="oldest">Älter</SelectItem>
                  <SelectItem value="name">Nach Name</SelectItem>
                  <SelectItem value="size">Nach Größe</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-700">Tag</label>
              <Input
                placeholder="Tag eingeben"
                value={filters.tag}
                onChange={(e) => setFilters({ ...filters, tag: e.target.value })}
                className="text-sm"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSearch} size="sm" className="flex-1">
              Suchen
            </Button>
            <Button onClick={handleReset} variant="outline" size="sm" className="flex-1 gap-1">
              <X className="w-4 h-4" />
              Zurücksetzen
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}