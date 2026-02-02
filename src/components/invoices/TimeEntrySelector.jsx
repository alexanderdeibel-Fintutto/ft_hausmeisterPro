import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';

export default function TimeEntrySelector({ 
  timeEntries, 
  selectedEntries, 
  onSelectionChange, 
  hourlyRate,
  clientId 
}) {
  const [groupBy, setGroupBy] = useState('date'); // 'date' or 'description'
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedGroups, setExpandedGroups] = useState({});

  const filteredEntries = useMemo(() => {
    return timeEntries.filter(entry => {
      const searchLower = searchTerm.toLowerCase();
      return (
        (entry.description && entry.description.toLowerCase().includes(searchLower)) ||
        format(new Date(entry.start_time), 'dd.MM.yyyy').includes(searchTerm)
      );
    });
  }, [timeEntries, searchTerm]);

  const groupedEntries = useMemo(() => {
    const groups = {};
    
    filteredEntries.forEach(entry => {
      let groupKey;
      if (groupBy === 'date') {
        groupKey = format(new Date(entry.start_time), 'dd.MM.yyyy', { locale: de });
      } else {
        groupKey = entry.description || 'Ohne Beschreibung';
      }

      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(entry);
    });

    return groups;
  }, [filteredEntries, groupBy]);

  const toggleGroup = (groupKey) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupKey]: !prev[groupKey]
    }));
  };

  const selectAllInGroup = (groupKey, checked) => {
    const groupEntries = groupedEntries[groupKey];
    if (checked) {
      const newSelection = [...selectedEntries, ...groupEntries.filter(e => !selectedEntries.includes(e.id)).map(e => e.id)];
      onSelectionChange(newSelection);
    } else {
      const newSelection = selectedEntries.filter(id => !groupEntries.map(e => e.id).includes(id));
      onSelectionChange(newSelection);
    }
  };

  const groupTotals = useMemo(() => {
    const totals = {};
    Object.keys(groupedEntries).forEach(groupKey => {
      const groupEntries = groupedEntries[groupKey];
      let hours = 0;
      let amount = 0;
      groupEntries.forEach(entry => {
        const h = entry.duration_minutes / 60;
        hours += h;
        amount += h * (hourlyRate || 0);
      });
      totals[groupKey] = { hours, amount };
    });
    return totals;
  }, [groupedEntries, hourlyRate]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Nach Beschreibung oder Datum suchen..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <Select value={groupBy} onValueChange={setGroupBy}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date">Nach Datum</SelectItem>
            <SelectItem value="description">Nach Aufgabe</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {Object.keys(groupedEntries).length === 0 ? (
        <Card className="p-6 text-center text-gray-600">
          Keine Zeiteinträge vorhanden
        </Card>
      ) : (
        <div className="space-y-2">
          {Object.entries(groupedEntries).map(([groupKey, entries]) => {
            const isExpanded = expandedGroups[groupKey] !== false;
            const groupTotal = groupTotals[groupKey];
            const allSelected = entries.every(e => selectedEntries.includes(e.id));
            const someSelected = entries.some(e => selectedEntries.includes(e.id));

            return (
              <div key={groupKey}>
                <button
                  onClick={() => toggleGroup(groupKey)}
                  className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <Checkbox
                      checked={allSelected}
                      indeterminate={someSelected && !allSelected}
                      onCheckedChange={(checked) => selectAllInGroup(groupKey, checked)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="text-left flex-1">
                      <p className="font-medium text-gray-900">{groupKey}</p>
                      <p className="text-xs text-gray-600">
                        {entries.length} Einträge • {groupTotal.hours.toFixed(2)}h • {groupTotal.amount.toFixed(2)} €
                      </p>
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-gray-600" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-600" />
                  )}
                </button>

                {isExpanded && (
                  <div className="ml-4 mt-1 space-y-1 border-l-2 border-gray-200 pl-4">
                    {entries.map(entry => {
                      const hours = entry.duration_minutes / 60;
                      const amount = hours * (hourlyRate || 0);
                      const isSelected = selectedEntries.includes(entry.id);

                      return (
                        <div
                          key={entry.id}
                          className={`flex items-center gap-3 p-2 rounded transition cursor-pointer ${
                            isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
                          }`}
                          onClick={() => {
                            if (isSelected) {
                              onSelectionChange(selectedEntries.filter(id => id !== entry.id));
                            } else {
                              onSelectionChange([...selectedEntries, entry.id]);
                            }
                          }}
                        >
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => {}}
                          />
                          <div className="flex-1 text-sm">
                            <p className="font-medium">{entry.description || 'Arbeitszeit'}</p>
                            <p className="text-xs text-gray-600">
                              {format(new Date(entry.start_time), 'HH:mm', { locale: de })} - {format(new Date(entry.end_time), 'HH:mm', { locale: de })}
                            </p>
                          </div>
                          <div className="text-right text-sm">
                            <p className="font-medium">{hours.toFixed(2)}h</p>
                            <p className="text-xs text-gray-600">{amount.toFixed(2)} €</p>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}