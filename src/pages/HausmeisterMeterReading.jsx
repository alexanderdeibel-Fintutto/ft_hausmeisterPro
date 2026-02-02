import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Camera } from 'lucide-react';
import { toast } from 'sonner';

export default function HausmeisterMeterReading() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meterType, setMeterType] = useState('water');
  const [readingValue, setReadingValue] = useState('');
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadReadings();
  }, []);

  const loadReadings = async () => {
    try {
      const readingsList = await base44.entities.MeterReading.list('-reading_date');
      setReadings(readingsList || []);
    } catch (err) {
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  const handleAddReading = async () => {
    if (!selectedUnit || !readingValue) {
      toast.error('Alle Felder erforderlich');
      return;
    }

    try {
      await base44.entities.MeterReading.create({
        unit_id: selectedUnit.id,
        org_id: selectedUnit.org_id,
        meter_type: meterType,
        reading_date: new Date().toISOString().split('T')[0],
        reading_value: parseFloat(readingValue),
        recorded_by: ''
      });

      setReadingValue('');
      setShowForm(false);
      loadReadings();
      toast.success('Ablesung gespeichert');
    } catch (err) {
      toast.error('Fehler beim Speichern');
    }
  };

  const deleteReading = async (id) => {
    if (!confirm('Wirklich löschen?')) return;
    try {
      await base44.entities.MeterReading.delete(id);
      loadReadings();
      toast.success('Ablesung gelöscht');
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  if (loading) return <div className="p-8">Lädt...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Zählerstandsverwaltung</h1>
          <Button onClick={() => setShowForm(!showForm)} className="bg-indigo-600">
            <Plus className="w-4 h-4 mr-2" />
            Neue Ablesung
          </Button>
        </div>

        {showForm && (
          <Card className="mb-8">
            <CardContent className="pt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Zählertyp</label>
                <select
                  value={meterType}
                  onChange={(e) => setMeterType(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="water">Wasser</option>
                  <option value="electricity">Strom</option>
                  <option value="gas">Gas</option>
                  <option value="heating">Heizung</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Zählerwert</label>
                <Input
                  type="number"
                  step="0.01"
                  value={readingValue}
                  onChange={(e) => setReadingValue(e.target.value)}
                  placeholder="z.B. 1234.56"
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={handleAddReading} className="flex-1">Speichern</Button>
                <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">
                  Abbrechen
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Readings */}
        <div className="space-y-3">
          {readings.map(reading => (
            <Card key={reading.id}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {reading.meter_type === 'water' ? '💧 Wasser' :
                       reading.meter_type === 'electricity' ? '⚡ Strom' :
                       reading.meter_type === 'gas' ? '🔥 Gas' : '🌡️ Heizung'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {new Date(reading.reading_date).toLocaleDateString('de-DE')}
                    </p>
                    <p className="text-lg font-mono mt-2">{reading.reading_value}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteReading(reading.id)}
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {readings.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Keine Ablesungen vorhanden</p>
          </div>
        )}
      </div>
    </div>
  );
}