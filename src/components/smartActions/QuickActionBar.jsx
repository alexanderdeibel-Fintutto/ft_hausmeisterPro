import React, { useState } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Command as CommandIcon, Zap, Plus, Clock, CheckSquare, TrendingUp } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { useNavigate } from 'react-router-dom';

export default function QuickActionBar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const actions = [
    {
      category: '✨ Schnelle Aktionen',
      items: [
        { icon: '➕', label: 'Neue Aufgabe', action: () => navigate(createPageUrl('NewTask')) },
        { icon: '📊', label: 'Zähler ablesen', action: () => navigate(createPageUrl('CaptureMeter')) },
        { icon: '⏱️', label: 'Zeit starten', action: () => navigate(createPageUrl('TimeTracking')) },
        { icon: '📸', label: 'Foto machen', action: () => navigate(createPageUrl('CapturePhoto')) },
      ]
    },
    {
      category: '📋 Übersichten',
      items: [
        { icon: '🏠', label: 'Dashboard', action: () => navigate(createPageUrl('HausmeisterProDashboard')) },
        { icon: '✅', label: 'Meine Aufgaben', action: () => navigate(createPageUrl('Tasks')) },
        { icon: '📈', label: 'Berichte', action: () => navigate(createPageUrl('HausmeisterReporting')) },
        { icon: '👥', label: 'Team', action: () => navigate(createPageUrl('HausmeisterTeamManagement')) },
      ]
    }
  ];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className="fixed bottom-6 left-6 w-14 h-14 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-all z-40"
          title="Schnelle Aktionen (Ctrl+K)"
        >
          <CommandIcon className="w-6 h-6" />
        </button>
      </PopoverTrigger>

      <PopoverContent side="top" align="start" className="w-56 p-0">
        <Command>
          <CommandInput placeholder="Aktion suchen..." />
          <CommandEmpty>Keine Aktion gefunden</CommandEmpty>

          {actions.map((group) => (
            <CommandGroup key={group.category} heading={group.category}>
              {group.items.map((item) => (
                <CommandItem
                  key={item.label}
                  value={item.label}
                  onSelect={() => {
                    item.action();
                    setOpen(false);
                  }}
                  className="cursor-pointer"
                >
                  <span className="text-xl mr-2">{item.icon}</span>
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </Command>
      </PopoverContent>
    </Popover>
  );
}