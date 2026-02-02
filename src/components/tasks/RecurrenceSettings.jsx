import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Calendar, X } from 'lucide-react';

export default function RecurrenceSettings({ isRecurring = false, recurrenceRule = null, onUpdate }) {
  const [enabled, setEnabled] = useState(isRecurring);
  const [frequency, setFrequency] = useState(recurrenceRule?.frequency || 'daily');
  const [interval, setInterval] = useState(recurrenceRule?.interval || 1);
  const [endDate, setEndDate] = useState(recurrenceRule?.end_date || '');

  const handleSave = () => {
    if (enabled) {
      onUpdate({
        is_recurring: true,
        recurrence_rule: {
          frequency,
          interval: parseInt(interval),
          end_date: endDate || null
        }
      });
    } else {
      onUpdate({
        is_recurring: false,
        recurrence_rule: null
      });
    }
  };

  const frequencyLabels = {
    daily: 'Täglich',
    weekly: 'Wöchentlich',
    biweekly: 'Jede 2 Wochen',
    monthly: 'Monatlich',
    quarterly: 'Quartal',
    yearly: 'Jährlich'
  };

  return (
    <Card className="p-4 space-y-4">
      <div>
        <h3 className="font-semibold flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4" />
          Wiederholung
        </h3>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="recurring"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="w-4 h-4"
            />
            <label htmlFor="recurring" className="text-sm font-medium cursor-pointer">
              Aufgabe wiederholen
            </label>
          </div>

          {enabled && (
            <div className="space-y-3 p-3 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium mb-2">Häufigkeit</label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  {Object.entries(frequencyLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Alle {frequency === 'weekly' ? 'X Wochen' : frequency === 'daily' ? 'X Tage' : 'X Monate'}
                </label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={interval}
                  onChange={(e) => setInterval(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Enddatum (optional)
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Leer lassen für unbegrenzte Wiederholung
                </p>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                <strong>Beispiel:</strong> Diese Aufgabe wird{' '}
                {frequency === 'daily' && `alle ${interval} Tag(e)`}
                {frequency === 'weekly' && `alle ${interval} Woche(n)`}
                {frequency === 'monthly' && `alle ${interval} Monat(e)`}
                {' '}wiederholt.
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-4">
          <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
            Speichern
          </Button>
          {enabled && (
            <Button
              onClick={() => {
                setEnabled(false);
                onUpdate({ is_recurring: false, recurrence_rule: null });
              }}
              variant="outline"
            >
              <X className="w-4 h-4 mr-2" />
              Deaktivieren
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}