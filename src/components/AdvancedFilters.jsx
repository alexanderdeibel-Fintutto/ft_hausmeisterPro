import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Filter } from 'lucide-react';

export default function AdvancedFilters({ onFilter }) {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    caseType: 'all',
    dateRange: 'all',
    search: ''
  });

  const handleChange = (key, value) => {
    const updated = { ...filters, [key]: value };
    setFilters(updated);
    onFilter(updated);
  };

  const resetFilters = () => {
    const empty = {
      status: 'all',
      priority: 'all',
      caseType: 'all',
      dateRange: 'all',
      search: ''
    };
    setFilters(empty);
    onFilter(empty);
  };

  const activeCount = Object.values(filters).filter(v => v !== 'all' && v !== '').length;

  return (
    <div className="space-y-3">
      <Button
        variant="outline"
        onClick={() => setShowFilters(!showFilters)}
        className="w-full justify-start"
      >
        <Filter className="w-4 h-4 mr-2" />
        Filter {activeCount > 0 && <span className="ml-auto bg-indigo-600 text-white px-2 py-0.5 rounded text-xs">{activeCount}</span>}
      </Button>

      {showFilters && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <input
              type="text"
              placeholder="Suche..."
              value={filters.search}
              onChange={(e) => handleChange('search', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />

            <select
              value={filters.status}
              onChange={(e) => handleChange('status', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="all">Alle Status</option>
              <option value="initial">Initial</option>
              <option value="preparing">Vorbereitung</option>
              <option value="submitted">Eingereicht</option>
              <option value="in_progress">In Bearbeitung</option>
              <option value="resolved">Gelöst</option>
              <option value="closed">Geschlossen</option>
            </select>

            <select
              value={filters.priority}
              onChange={(e) => handleChange('priority', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="all">Alle Prioritäten</option>
              <option value="low">Niedrig</option>
              <option value="medium">Mittel</option>
              <option value="high">Hoch</option>
              <option value="urgent">Dringend</option>
            </select>

            <select
              value={filters.caseType}
              onChange={(e) => handleChange('caseType', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="all">Alle Falltypen</option>
              <option value="kaution">Kaution</option>
              <option value="nebenkostenabrechnung">Nebenkosten</option>
              <option value="kuendigung">Kündigung</option>
              <option value="reparatur">Reparatur</option>
              <option value="sonstiges">Sonstiges</option>
            </select>

            <select
              value={filters.dateRange}
              onChange={(e) => handleChange('dateRange', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="all">Alle Zeiträume</option>
              <option value="today">Heute</option>
              <option value="week">Diese Woche</option>
              <option value="month">Dieser Monat</option>
              <option value="year">Dieses Jahr</option>
            </select>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                onClick={resetFilters}
                className="flex-1"
              >
                <X className="w-4 h-4 mr-1" />
                Zurücksetzen
              </Button>
              <Button
                onClick={() => setShowFilters(false)}
                className="flex-1 bg-indigo-600"
              >
                Anwenden
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}