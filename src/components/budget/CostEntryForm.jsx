import React, { useState } from 'react';
import { supabase } from '../services/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, X } from 'lucide-react';
import { toast } from 'sonner';

export default function CostEntryForm({ taskId, buildingId, orgId, onCostAdded }) {
  const [formData, setFormData] = useState({
    cost_type: 'material',
    description: '',
    quantity: 1,
    unit: 'Stück',
    unit_price: 0,
    vendor: '',
    date_incurred: new Date().toISOString().split('T')[0],
    invoice_number: ''
  });
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const costTypes = [
    { value: 'material', label: 'Material' },
    { value: 'labor', label: 'Arbeitszeit' },
    { value: 'external_service', label: 'Externe Dienstleistung' },
    { value: 'equipment', label: 'Ausrüstung' },
    { value: 'other', label: 'Sonstiges' }
  ];

  const units = ['Stück', 'Stunde', 'Meter', 'Quadratmeter', 'Kubometer', 'Liter', 'Kilogramm', 'Paket'];

  const totalCost = (formData.quantity || 0) * (formData.unit_price || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.description || !formData.unit_price) {
      toast.error('Bitte alle erforderlichen Felder ausfüllen');
      return;
    }

    try {
      setSaving(true);

      const { error } = await supabase
        .from('cost_entries')
        .insert({
          org_id: orgId,
          task_id: taskId,
          building_id: buildingId,
          cost_type: formData.cost_type,
          description: formData.description,
          quantity: formData.quantity,
          unit: formData.unit,
          unit_price: formData.unit_price,
          total_cost: totalCost,
          vendor: formData.vendor,
          date_incurred: formData.date_incurred,
          invoice_number: formData.invoice_number,
          status: 'pending'
        });

      if (error) throw error;

      toast.success('Kosten hinzugefügt!');
      setFormData({
        cost_type: 'material',
        description: '',
        quantity: 1,
        unit: 'Stück',
        unit_price: 0,
        vendor: '',
        date_incurred: new Date().toISOString().split('T')[0],
        invoice_number: ''
      });
      setShowForm(false);
      onCostAdded?.();
    } catch (error) {
      console.error('Error adding cost:', error);
      toast.error('Fehler beim Hinzufügen der Kosten');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {!showForm ? (
        <Button
          onClick={() => setShowForm(true)}
          className="bg-green-600 hover:bg-green-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Kosten hinzufügen
        </Button>
      ) : (
        <Card className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Kostenerfassung</h3>
            <button
              onClick={() => setShowForm(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Art der Kosten *</Label>
              <Select
                value={formData.cost_type}
                onValueChange={(value) => setFormData({...formData, cost_type: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {costTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Beschreibung *</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="z.B. Lackdose Farbe Weiß 5L"
                rows={2}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Menge *</Label>
                <Input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({...formData, quantity: parseFloat(e.target.value) || 0})}
                  required
                />
              </div>
              <div>
                <Label>Einheit *</Label>
                <Select
                  value={formData.unit}
                  onValueChange={(value) => setFormData({...formData, unit: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map(unit => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Preis pro Einheit (€) *</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.unit_price}
                  onChange={(e) => setFormData({...formData, unit_price: parseFloat(e.target.value) || 0})}
                  required
                />
              </div>
              <div>
                <Label>Gesamtkosten (€)</Label>
                <Input
                  type="number"
                  disabled
                  value={totalCost.toFixed(2)}
                  className="bg-gray-50"
                />
              </div>
            </div>

            <div>
              <Label>Anbieter</Label>
              <Input
                value={formData.vendor}
                onChange={(e) => setFormData({...formData, vendor: e.target.value})}
                placeholder="z.B. Baumarkt Schmidt"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Datum</Label>
                <Input
                  type="date"
                  value={formData.date_incurred}
                  onChange={(e) => setFormData({...formData, date_incurred: e.target.value})}
                />
              </div>
              <div>
                <Label>Rechnungsnummer</Label>
                <Input
                  value={formData.invoice_number}
                  onChange={(e) => setFormData({...formData, invoice_number: e.target.value})}
                  placeholder="z.B. RG-2024-001"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                type="submit"
                disabled={saving}
                className="bg-green-600 hover:bg-green-700"
              >
                {saving ? 'Wird gespeichert...' : 'Kosten speichern'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
              >
                Abbrechen
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}