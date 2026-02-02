import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Filter, X } from 'lucide-react';

export default function PropertyFilters({
  buildings,
  units,
  onFilterChange,
  currentFilters,
}) {
  const unitTypes = [...new Set(units.map(u => u.unit_type).filter(Boolean))];

  const handleBuildingChange = (e) => {
    onFilterChange({
      ...currentFilters,
      buildingId: e.target.value || null,
    });
  };

  const handleUnitTypeChange = (e) => {
    onFilterChange({
      ...currentFilters,
      unitType: e.target.value || null,
    });
  };

  const handleStartDateChange = (e) => {
    onFilterChange({
      ...currentFilters,
      startDate: e.target.value || null,
    });
  };

  const handleEndDateChange = (e) => {
    onFilterChange({
      ...currentFilters,
      endDate: e.target.value || null,
    });
  };

  const handleReset = () => {
    onFilterChange({
      buildingId: null,
      unitType: null,
      startDate: null,
      endDate: null,
    });
  };

  const hasActiveFilters = Object.values(currentFilters).some(v => v !== null);

  return (
    <Card className="mb-6 p-4 bg-white shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-slate-600" />
          <h3 className="text-lg font-semibold text-slate-900">Filter</h3>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="text-red-600 hover:text-red-700"
          >
            <X className="w-4 h-4 mr-1" />
            Filter zurücksetzen
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Gebäude
          </label>
          <select
            value={currentFilters.buildingId || ''}
            onChange={handleBuildingChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Alle Gebäude</option>
            {buildings.map(b => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Objekttyp
          </label>
          <select
            value={currentFilters.unitType || ''}
            onChange={handleUnitTypeChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Alle Typen</option>
            {unitTypes.map(type => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Startdatum
          </label>
          <input
            type="date"
            value={currentFilters.startDate || ''}
            onChange={handleStartDateChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Enddatum
          </label>
          <input
            type="date"
            value={currentFilters.endDate || ''}
            onChange={handleEndDateChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </Card>
  );
}