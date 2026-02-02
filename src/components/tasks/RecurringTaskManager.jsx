import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Repeat, Trash2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const WEEKDAYS = [
  { value: 0, label: 'Sonntag' },
  { value: 1, label: 'Montag' },
  { value: 2, label: 'Dienstag' },
  { value: 3, label: 'Mittwoch' },
  { value: 4, label: 'Donnerstag' },
  { value: 5, label: 'Freitag' },
  { value: 6, label: 'Samstag' }
];

export default function RecurringTaskManager({ taskId, taskDueDate }) {
  const [pattern, setPattern] = useState('daily');
  const [selectedDays, setSelectedDays] = useState([]);
  const [dayOfMonth, setDayOfMonth] = useState(1);
  const [startDate, setStartDate] = useState(taskDueDate || new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const queryClient = useQueryClient();

  const { data: recurring } = useQuery({
    queryKey: ['recurringTask', taskId],
    queryFn: () => base44.entities.RecurringTask.filter({ task_id: taskId })
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.RecurringTask.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurringTask', taskId] });
      setPattern('daily');
      setSelectedDays([]);
      setDayOfMonth(1);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.RecurringTask.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['recurringTask', taskId] })
  });

  const handleAddRecurring = () => {
    const data = {
      task_id: taskId,
      recurrence_pattern: pattern,
      start_date: startDate
    };

    if (endDate) data.end_date = endDate;
    if (pattern === 'weekly' || pattern === 'biweekly') {
      data.recurrence_days = selectedDays.length > 0 ? selectedDays : [new Date(startDate).getDay()];
    }
    if (pattern === 'monthly') {
      data.recurrence_day_of_month = dayOfMonth;
    }

    createMutation.mutate(data);
  };

  const isActive = recurring && recurring.length > 0 && recurring[0].active;

  return (
    <div className="space-y-4">
      {isActive && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded">
          <Repeat className="w-4 h-4 text-green-600" />
          <span className="text-sm font-medium text-green-900">
            Diese Task wiederholt sich
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => deleteMutation.mutate(recurring[0].id)}
            className="ml-auto"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        </div>
      )}

      {!isActive && (
        <div className="space-y-3 p-3 bg-gray-50 rounded">
          <label className="text-sm font-medium">Wiederholungsmuster</label>
          <Select value={pattern} onValueChange={setPattern}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Täglich</SelectItem>
              <SelectItem value="weekly">Wöchentlich</SelectItem>
              <SelectItem value="biweekly">Alle 2 Wochen</SelectItem>
              <SelectItem value="monthly">Monatlich</SelectItem>
            </SelectContent>
          </Select>

          {(pattern === 'weekly' || pattern === 'biweekly') && (
            <div className="space-y-2">
              <Label className="text-xs">Wochentage</Label>
              <div className="grid grid-cols-2 gap-2">
                {WEEKDAYS.map(day => (
                  <div key={day.value} className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedDays.includes(day.value)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedDays([...selectedDays, day.value]);
                        } else {
                          setSelectedDays(selectedDays.filter(d => d !== day.value));
                        }
                      }}
                    />
                    <label className="text-sm cursor-pointer">{day.label}</label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pattern === 'monthly' && (
            <div>
              <Label className="text-xs">Tag des Monats</Label>
              <Input
                type="number"
                min="1"
                max="31"
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(parseInt(e.target.value))}
              />
            </div>
          )}

          <div>
            <Label className="text-xs">Startdatum</Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div>
            <Label className="text-xs">Enddatum (optional)</Label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <Button onClick={handleAddRecurring} className="w-full">
            <Repeat className="w-4 h-4 mr-2" />
            Wiederholung einrichten
          </Button>
        </div>
      )}
    </div>
  );
}