import React, { useState, useEffect } from 'react';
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
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function BudgetManagementPanel({ orgId, buildingId }) {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    budget_name: '',
    total_budget: 0,
    budget_category: 'maintenance',
    fiscal_year: new Date().getFullYear(),
    start_date: '',
    end_date: ''
  });

  const categories = [
    { value: 'maintenance', label: 'Instandhaltung' },
    { value: 'repairs', label: 'Reparaturen' },
    { value: 'improvements', label: 'Verbesserungen' },
    { value: 'utilities', label: 'Nebenkosten' },
    { value: 'other', label: 'Sonstiges' }
  ];

  useEffect(() => {
    loadBudgets();
  }, [orgId, buildingId]);

  const loadBudgets = async () => {
    try {
      const { data } = await supabase
        .from('budget_allocations')
        .select('*')
        .eq('org_id', orgId)
        .eq('building_id', buildingId)
        .eq('status', 'active')
        .order('start_date', { ascending: false });

      setBudgets(data || []);
    } catch (error) {
      console.error('Error loading budgets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        const { error } = await supabase
          .from('budget_allocations')
          .update({
            budget_name: formData.budget_name,
            total_budget: formData.total_budget,
            budget_category: formData.budget_category,
            fiscal_year: formData.fiscal_year,
            start_date: formData.start_date,
            end_date: formData.end_date
          })
          .eq('id', editingId);

        if (error) throw error;
        toast.success('Budget aktualisiert!');
      } else {
        const { error } = await supabase
          .from('budget_allocations')
          .insert({
            org_id: orgId,
            building_id: buildingId,
            budget_name: formData.budget_name,
            total_budget: formData.total_budget,
            allocated_budget: formData.total_budget,
            budget_category: formData.budget_category,
            fiscal_year: formData.fiscal_year,
            start_date: formData.start_date,
            end_date: formData.end_date,
            status: 'active'
          });

        if (error) throw error;
        toast.success('Budget erstellt!');
      }

      resetForm();
      loadBudgets();
    } catch (error) {
      console.error('Error saving budget:', error);
      toast.error('Fehler beim Speichern');
    }
  };

  const handleEdit = (budget) => {
    setFormData({
      budget_name: budget.budget_name,
      total_budget: budget.total_budget,
      budget_category: budget.budget_category,
      fiscal_year: budget.fiscal_year,
      start_date: budget.start_date,
      end_date: budget.end_date
    });
    setEditingId(budget.id);
    setShowForm(true);
  };

  const handleDelete = async (budgetId) => {
    if (!window.confirm('Budget wirklich löschen?')) return;

    try {
      const { error } = await supabase
        .from('budget_allocations')
        .delete()
        .eq('id', budgetId);

      if (error) throw error;
      toast.success('Budget gelöscht');
      loadBudgets();
    } catch (error) {
      console.error('Error deleting budget:', error);
      toast.error('Fehler beim Löschen');
    }
  };

  const resetForm = () => {
    setFormData({
      budget_name: '',
      total_budget: 0,
      budget_category: 'maintenance',
      fiscal_year: new Date().getFullYear(),
      start_date: '',
      end_date: ''
    });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) return <div className="text-center py-4">Wird geladen...</div>;

  return (
    <div className="space-y-4">
      {!showForm ? (
        <Button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Neues Budget
        </Button>
      ) : (
        <Card className="p-4">
          <h3 className="font-semibold text-gray-900 mb-4">
            {editingId ? 'Budget bearbeiten' : 'Neues Budget'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Budget Name *</Label>
              <Input
                value={formData.budget_name}
                onChange={(e) => setFormData({...formData, budget_name: e.target.value})}
                placeholder="z.B. Jahresbudget 2024"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Betrag (€) *</Label>
                <Input
                  type="number"
                  min="0"
                  step="100"
                  value={formData.total_budget}
                  onChange={(e) => setFormData({...formData, total_budget: parseFloat(e.target.value) || 0})}
                  required
                />
              </div>
              <div>
                <Label>Kategorie</Label>
                <Select
                  value={formData.budget_category}
                  onValueChange={(value) => setFormData({...formData, budget_category: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Start</Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                />
              </div>
              <div>
                <Label>Ende</Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingId ? 'Aktualisieren' : 'Erstellen'}
              </Button>
              <Button type="button" variant="outline" onClick={resetForm}>
                Abbrechen
              </Button>
            </div>
          </form>
        </Card>
      )}

      {budgets.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold text-gray-900">Aktive Budgets</h3>
          {budgets.map((budget) => (
            <Card key={budget.id} className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900">{budget.budget_name}</h4>
                  <p className="text-sm text-gray-500">
                    {categories.find(c => c.value === budget.budget_category)?.label} • {budget.fiscal_year}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(budget)}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(budget.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="bg-gray-50 rounded p-3">
                <p className="text-lg font-bold text-gray-900">
                  €{budget.total_budget.toLocaleString('de-DE', {minimumFractionDigits: 2})}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {budget.start_date && `${budget.start_date} bis ${budget.end_date}`}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}