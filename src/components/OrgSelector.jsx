import React from 'react';
import { Building2, ChevronDown } from 'lucide-react';

export default function OrgSelector({ orgs, selectedOrg, onSelect, isOpen, onToggle }) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className="
          w-full flex items-center justify-between gap-2
          px-4 py-3 rounded-lg
          bg-blue-600 hover:bg-blue-700 text-white
          font-semibold transition-colors
        "
      >
        <div className="flex items-center gap-2 min-w-0">
          <Building2 className="w-5 h-5 flex-shrink-0" />
          <span className="truncate">{selectedOrg?.name || 'Org wählen...'}</span>
        </div>
        <ChevronDown className={`w-5 h-5 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border rounded-lg shadow-lg z-50">
          {orgs.map(org => (
            <button
              key={org.id}
              onClick={() => onSelect(org)}
              className={`
                w-full text-left px-4 py-3 border-b last:border-b-0
                transition-colors
                ${selectedOrg?.id === org.id 
                  ? 'bg-blue-50 text-blue-900 font-semibold' 
                  : 'hover:bg-gray-50'
                }
              `}
            >
              <div className="font-medium">{org.name}</div>
              {org.phone && <div className="text-xs text-gray-500">{org.phone}</div>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}