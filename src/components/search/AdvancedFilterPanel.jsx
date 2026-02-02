import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AdvancedFilterPanel({
  filters = [],
  onFiltersChange = null,
  onReset = null
}) {
  const [expandedGroup, setExpandedGroup] = useState(null);
  const [selectedFilters, setSelectedFilters] = useState({});

  const handleFilterChange = (groupId, value, isChecked) => {
    setSelectedFilters(prev => {
      const group = prev[groupId] || [];
      return {
        ...prev,
        [groupId]: isChecked
          ? [...group, value]
          : group.filter(v => v !== value)
      };
    });
    onFiltersChange?.(selectedFilters);
  };

  const handleReset = () => {
    setSelectedFilters({});
    onReset?.();
  };

  const activeFiltersCount = Object.values(selectedFilters).reduce(
    (sum, filters) => sum + filters.length,
    0
  );

  return (
    <Card className="card-interactive">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Filter</CardTitle>
          {activeFiltersCount > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleReset}
              className="text-xs"
            >
              Zurücksetzen ({activeFiltersCount})
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {filters.map(group => (
            <div key={group.id} className="border rounded-lg">
              <button
                onClick={() => setExpandedGroup(
                  expandedGroup === group.id ? null : group.id
                )}
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50"
              >
                <span className="font-medium text-sm">{group.label}</span>
                <ChevronDown
                  className={cn(
                    'w-4 h-4 transition-transform',
                    expandedGroup === group.id && 'rotate-180'
                  )}
                />
              </button>

              {expandedGroup === group.id && (
                <div className="border-t p-3 space-y-2">
                  {group.options.map(option => (
                    <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={(selectedFilters[group.id] || []).includes(option.value)}
                        onChange={(e) => handleFilterChange(group.id, option.value, e.target.checked)}
                        className="rounded"
                      />
                      <span className="text-sm">{option.label}</span>
                      {option.count !== undefined && (
                        <span className="text-xs text-gray-500 ml-auto">({option.count})</span>
                      )}
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}