import React from 'react';
import { MapPin, AlertCircle, Menu } from 'lucide-react';

export default function HausmeisterHeader({ currentOrg, openTaskCount, onMenuClick }) {
  return (
    <header className="bg-white border-b sticky top-0 z-40 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo & Org */}
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={onMenuClick} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg">
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-gray-900 truncate">HausmeisterPro</h1>
            {currentOrg && (
              <p className="text-xs text-gray-500 truncate">{currentOrg.name}</p>
            )}
          </div>
        </div>

        {/* Alert Badge */}
        {openTaskCount > 0 && (
          <div className="flex items-center gap-2 bg-red-50 px-3 py-2 rounded-lg">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span className="text-sm font-medium text-red-700">{openTaskCount} offene Aufgaben</span>
          </div>
        )}
      </div>
    </header>
  );
}