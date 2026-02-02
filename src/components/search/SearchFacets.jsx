import React from 'react';
import { Badge } from '@/components/ui/badge';

export default function SearchFacets({
  facets = [],
  selectedFacets = {},
  onFacetChange = null
}) {
  return (
    <div className="space-y-4">
      {facets.map(facet => (
        <div key={facet.id}>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">
            {facet.label}
          </h4>
          <div className="flex flex-wrap gap-2">
            {facet.values.map(value => {
              const isSelected = (selectedFacets[facet.id] || []).includes(value.name);
              
              return (
                <button
                  key={value.name}
                  onClick={() => onFacetChange?.(facet.id, value.name)}
                  className={`px-3 py-1 rounded-full text-sm transition-all ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                  }`}
                >
                  {value.name}
                  <span className="ml-2 text-xs opacity-75">
                    ({value.count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}