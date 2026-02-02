import React from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Filter, X } from 'lucide-react';

export default function TaskFilters({ filters, onFiltersChange, teamMembers = [] }) {
  const handleFilterChange = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const hasActiveFilters = Object.values(filters).some(v => v && v !== '');

  return (
    <div className="p-4 bg-gray-50 rounded-lg border space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <Filter className="w-5 h-5 text-gray-600" />
        <h3 className="font-semibold text-gray-900">Filter</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <Input
          placeholder="Task-Name suchen..."
          value={filters.search || ''}
          onChange={(e) => handleFilterChange('search', e.target.value)}
        />

        {/* Status */}
        <Select value={filters.status || 'all'} onValueChange={(v) => handleFilterChange('status', v)}>
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Status</SelectItem>
            <SelectItem value="todo">Zu erledigen</SelectItem>
            <SelectItem value="in_progress">In Bearbeitung</SelectItem>
            <SelectItem value="done">Abgeschlossen</SelectItem>
          </SelectContent>
        </Select>

        {/* Priority */}
        <Select value={filters.priority || 'all'} onValueChange={(v) => handleFilterChange('priority', v)}>
          <SelectTrigger>
            <SelectValue placeholder="Priorität" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Prioritäten</SelectItem>
            <SelectItem value="low">Niedrig</SelectItem>
            <SelectItem value="medium">Mittel</SelectItem>
            <SelectItem value="high">Hoch</SelectItem>
            <SelectItem value="urgent">Dringend</SelectItem>
            <SelectItem value="critical">Kritisch</SelectItem>
          </SelectContent>
        </Select>

        {/* Assignee */}
        {teamMembers.length > 0 && (
          <Select value={filters.assignee || 'all'} onValueChange={(v) => handleFilterChange('assignee', v)}>
            <SelectTrigger>
              <SelectValue placeholder="Zugewiesen an" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle Zuweisungen</SelectItem>
              {teamMembers.map(member => (
                <SelectItem key={member} value={member}>
                  {member}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Due Date */}
        <Select value={filters.dueDate || 'all'} onValueChange={(v) => handleFilterChange('dueDate', v)}>
          <SelectTrigger>
            <SelectValue placeholder="Fälligkeitsdatum" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Daten</SelectItem>
            <SelectItem value="today">Heute</SelectItem>
            <SelectItem value="week">Diese Woche</SelectItem>
            <SelectItem value="month">Dieser Monat</SelectItem>
            <SelectItem value="overdue">Überfällig</SelectItem>
          </SelectContent>
        </Select>

        {/* Sort */}
        <Select value={filters.sort || 'created'} onValueChange={(v) => handleFilterChange('sort', v)}>
          <SelectTrigger>
            <SelectValue placeholder="Sortieren" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="created">Neueste zuerst</SelectItem>
            <SelectItem value="due_date">Nach Fälligkeitsdatum</SelectItem>
            <SelectItem value="priority">Nach Priorität</SelectItem>
            <SelectItem value="title">Nach Name (A-Z)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onFiltersChange({
              search: '',
              status: 'all',
              priority: 'all',
              assignee: 'all',
              dueDate: 'all',
              sort: 'created'
            })}
          >
            <X className="w-4 h-4 mr-1" />
            Filter zurücksetzen
          </Button>
        </div>
      )}
    </div>
  );
}