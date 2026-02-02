import React, { useState, useEffect } from 'react';
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Search, FileText, CheckSquare, Clock, Building, Users } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState([]);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const down = (e) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(true);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    const searchTimeout = setTimeout(() => {
      performSearch(query);
    }, 300);

    return () => clearTimeout(searchTimeout);
  }, [query]);

  const performSearch = async (searchQuery) => {
    try {
      const lowerQuery = searchQuery.toLowerCase();

      // Search across multiple entities
      const [tasks, timeEntries, buildings, members] = await Promise.all([
        base44.entities.Task.list(),
        base44.entities.TimeEntry.list(),
        base44.entities.Building.list(),
        base44.entities.OrgMember.list()
      ]);

      const taskResults = tasks
        .filter(t => 
          t.title?.toLowerCase().includes(lowerQuery) || 
          t.description?.toLowerCase().includes(lowerQuery)
        )
        .map(t => ({ type: 'task', icon: CheckSquare, title: t.title, id: t.id, data: t }));

      const buildingResults = buildings
        .filter(b => 
          b.name?.toLowerCase().includes(lowerQuery) || 
          b.street?.toLowerCase().includes(lowerQuery)
        )
        .map(b => ({ type: 'building', icon: Building, title: b.name, id: b.id, data: b }));

      const timeResults = timeEntries
        .filter(t => t.description?.toLowerCase().includes(lowerQuery))
        .slice(0, 5)
        .map(t => ({ type: 'time', icon: Clock, title: t.description || 'Zeiteintrag', id: t.id, data: t }));

      setResults([...taskResults, ...buildingResults, ...timeResults]);
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  const handleSelect = (result) => {
    setOpen(false);
    
    if (result.type === 'task') {
      navigate(createPageUrl('TaskDetail', { id: result.id }));
    } else if (result.type === 'building') {
      navigate(createPageUrl('Buildings'));
    } else if (result.type === 'time') {
      navigate(createPageUrl('TimeTracking'));
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all text-sm text-gray-600"
      >
        <Search className="w-4 h-4" />
        <span>Suchen...</span>
        <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-white px-1.5 font-mono text-xs">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput 
          placeholder="Aufgaben, Gebäude, Zeiteinträge..." 
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>Keine Ergebnisse gefunden</CommandEmpty>
          
          {results.length > 0 && (
            <CommandGroup heading="Suchergebnisse">
              {results.map((result) => {
                const Icon = result.icon;
                return (
                  <CommandItem
                    key={`${result.type}-${result.id}`}
                    onSelect={() => handleSelect(result)}
                    className="cursor-pointer"
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    <span>{result.title}</span>
                    <span className="ml-auto text-xs text-gray-500">
                      {result.type === 'task' && '📋'}
                      {result.type === 'building' && '🏢'}
                      {result.type === 'time' && '⏱️'}
                    </span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}