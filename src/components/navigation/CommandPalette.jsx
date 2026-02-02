import React, { useState, useEffect } from 'react';
import { createPageUrl } from '@/utils';
import { useNavigate } from 'react-router-dom';
import { Search, Command, FileText, Users, Home, Settings, LogOut } from 'lucide-react';
import { Input } from '@/components/ui/input';

const COMMANDS = [
  { id: 'create-invoice', label: 'Neue Rechnung erstellen', href: 'CreateInvoice', icon: FileText },
  { id: 'manage-team', label: 'Team verwalten', href: 'TeamManagement', icon: Users },
  { id: 'view-buildings', label: 'Gebäude anzeigen', href: 'Buildings', icon: Home },
  { id: 'settings', label: 'Einstellungen', href: 'Settings', icon: Settings },
  { id: 'dashboard', label: 'Zum Dashboard', href: 'Dashboard', icon: Home },
  { id: 'invoices', label: 'Rechnungen', href: 'Invoices', icon: FileText },
  { id: 'time-tracking', label: 'Zeiterfassung', href: 'TimeTracking', icon: Command },
];

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(!isOpen);
        setQuery('');
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const filtered = COMMANDS.filter(cmd =>
    cmd.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (href) => {
    navigate(createPageUrl(href));
    setIsOpen(false);
    setQuery('');
  };

  return (
    <>
      {/* Keyboard Shortcut Trigger */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 right-4 z-40 flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm text-gray-600 dark:text-gray-400"
      >
        <Search className="w-4 h-4" />
        <span>Cmd+K</span>
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsOpen(false)}
          />

          {/* Command Palette */}
          <div className="relative w-full max-w-xl bg-white dark:bg-gray-900 rounded-lg shadow-2xl">
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b dark:border-gray-800">
              <Search className="w-5 h-5 text-gray-400" />
              <Input
                autoFocus
                placeholder="Befehl eingeben..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="border-0 focus-visible:ring-0 focus-visible:outline-none"
              />
            </div>

            {/* Results */}
            <div className="max-h-96 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  Kein Befehl gefunden
                </div>
              ) : (
                <div className="divide-y dark:divide-gray-800">
                  {filtered.map((cmd) => {
                    const Icon = cmd.icon;
                    return (
                      <button
                        key={cmd.id}
                        onClick={() => handleSelect(cmd.href)}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-left"
                      >
                        <Icon className="w-4 h-4 text-gray-400" />
                        <span className="flex-1">{cmd.label}</span>
                        <kbd className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                          ⏎
                        </kbd>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t dark:border-gray-800 px-4 py-2 text-xs text-gray-500 flex justify-between">
              <span>Esc zum Schließen</span>
              <span>↑ ↓ zum Navigieren</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}