import React from 'react';
import { Button } from '@/components/ui/button';
import { Filter, X } from 'lucide-react';

export default function ReportFilters({ filters, onFilterChange }) {
  const [showFilters, setShowFilters] = React.useState(false);

  const handleReportTypeChange = (type) => {
    onFilterChange({
      ...filters,
      reportType: filters.reportType === type ? null : type
    });
  };

  const handleDateRangeChange = (range) => {
    onFilterChange({
      ...filters,
      dateRange: filters.dateRange === range ? null : range
    });
  };

  const hasActiveFilters = filters.reportType || filters.dateRange;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button
          onClick={() => setShowFilters(!showFilters)}
          variant={hasActiveFilters ? 'default' : 'outline'}
          size="sm"
          className="gap-2"
        >
          <Filter className="w-4 h-4" />
          Filter
          {hasActiveFilters && <span className="ml-2 px-2 py-1 bg-blue-600 text-white rounded-full text-xs">aktiv</span>}
        </Button>

        {hasActiveFilters && (
          <Button
            onClick={() => onFilterChange({ reportType: null, dateRange: null })}
            variant="ghost"
            size="sm"
            className="gap-2"
          >
            <X className="w-4 h-4" />
            Zurücksetzen
          </Button>
        )}
      </div>

      {showFilters && (
        <div className="p-4 bg-gray-50 rounded-lg space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Berichttyp</label>
            <div className="flex flex-wrap gap-2">
              {['task_summary', 'user_capacity', 'team_performance'].map(type => (
                <Button
                  key={type}
                  onClick={() => handleReportTypeChange(type)}
                  variant={filters.reportType === type ? 'default' : 'outline'}
                  size="sm"
                  className="text-xs"
                >
                  {type === 'task_summary' && 'Tasks'}
                  {type === 'user_capacity' && 'Auslastung'}
                  {type === 'team_performance' && 'Team-Performance'}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Zeitraum</label>
            <div className="flex flex-wrap gap-2">
              {['week', 'month', 'quarter', 'year'].map(range => (
                <Button
                  key={range}
                  onClick={() => handleDateRangeChange(range)}
                  variant={filters.dateRange === range ? 'default' : 'outline'}
                  size="sm"
                  className="text-xs"
                >
                  {range === 'week' && 'Diese Woche'}
                  {range === 'month' && 'Diesen Monat'}
                  {range === 'quarter' && 'Dieses Quartal'}
                  {range === 'year' && 'Dieses Jahr'}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}