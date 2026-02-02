import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Card } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { AlertTriangle, TrendingUp } from 'lucide-react';

export default function BudgetReportWidget({ orgId, buildingId }) {
  const [budgets, setBudgets] = useState([]);
  const [variance, setVariance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBudgetData();
  }, [orgId, buildingId]);

  const loadBudgetData = async () => {
    try {
      // Load budgets with cost data
      const { data: budgetData } = await supabase
        .from('budget_allocations')
        .select('*')
        .eq('org_id', orgId)
        .eq('building_id', buildingId)
        .eq('status', 'active');

      if (budgetData) {
        // Load costs for each budget
        const budgetsWithCosts = await Promise.all(
          budgetData.map(async (budget) => {
            const { data: costs } = await supabase
              .from('cost_entries')
              .select('total_cost')
              .eq('org_id', orgId)
              .eq('building_id', buildingId)
              .gte('date_incurred', budget.start_date)
              .lte('date_incurred', budget.end_date);

            const totalSpent = (costs || []).reduce((sum, c) => sum + (c.total_cost || 0), 0);
            const variance = totalSpent - budget.total_budget;

            return {
              ...budget,
              spent_amount: totalSpent,
              variance_amount: variance,
              variance_percentage: ((variance / budget.total_budget) * 100).toFixed(1),
              remaining: budget.total_budget - totalSpent,
              utilization: ((totalSpent / budget.total_budget) * 100).toFixed(1)
            };
          })
        );

        setBudgets(budgetsWithCosts);
        setVariance(budgetsWithCosts);
      }
    } catch (error) {
      console.error('Error loading budget data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-4">Wird geladen...</div>;
  }

  if (budgets.length === 0) {
    return (
      <Card className="p-4 text-center text-gray-500">
        <p>Keine aktiven Budgets vorhanden</p>
      </Card>
    );
  }

  const chartData = budgets.map(b => ({
    name: b.budget_name,
    Budget: b.total_budget,
    Ausgegeben: b.spent_amount,
    Verbleibend: b.remaining
  }));

  const overBudget = budgets.filter(b => b.spent_amount > b.total_budget);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {budgets.map((budget) => (
          <Card key={budget.id} className={`p-4 ${budget.spent_amount > budget.total_budget ? 'border-red-200 bg-red-50' : ''}`}>
            <h4 className="font-semibold text-gray-900 text-sm mb-2">{budget.budget_name}</h4>
            <div className="space-y-2">
              <div>
                <p className="text-xs text-gray-500">Budget</p>
                <p className="text-lg font-bold text-gray-900">
                  €{budget.total_budget.toLocaleString('de-DE', {maximumFractionDigits: 0})}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Ausgegeben</p>
                <p className={`text-lg font-bold ${budget.spent_amount > budget.total_budget ? 'text-red-600' : 'text-green-600'}`}>
                  €{budget.spent_amount.toLocaleString('de-DE', {maximumFractionDigits: 0})}
                </p>
              </div>
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-600">Auslastung</span>
                  <span className={`text-sm font-bold ${budget.utilization > 100 ? 'text-red-600' : budget.utilization > 75 ? 'text-yellow-600' : 'text-green-600'}`}>
                    {budget.utilization}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1 overflow-hidden">
                  <div
                    className={`h-full ${budget.utilization > 100 ? 'bg-red-600' : budget.utilization > 75 ? 'bg-yellow-500' : 'bg-green-500'}`}
                    style={{width: `${Math.min(budget.utilization, 100)}%`}}
                  />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Chart */}
      <Card className="p-4">
        <h3 className="font-semibold text-gray-900 mb-4">Budget vs. Ausgegeben</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value) => `€${value.toLocaleString('de-DE', {maximumFractionDigits: 0})}`} />
            <Legend />
            <Bar dataKey="Budget" fill="#3b82f6" />
            <Bar dataKey="Ausgegeben" fill="#8b5cf6" />
            <Bar dataKey="Verbleibend" fill="#10b981" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Warnings */}
      {overBudget.length > 0 && (
        <Card className="p-4 border-red-200 bg-red-50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-red-900 mb-2">Budget Überschreitungen</h4>
              <ul className="space-y-1">
                {overBudget.map(b => (
                  <li key={b.id} className="text-sm text-red-700">
                    <strong>{b.budget_name}</strong>: €{Math.abs(b.variance_amount).toLocaleString('de-DE', {maximumFractionDigits: 2})} über Budget (+{Math.abs(b.variance_percentage)}%)
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}

      {/* Detail Table */}
      <Card className="p-4">
        <h3 className="font-semibold text-gray-900 mb-4">Detailübersicht</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b">
              <tr className="text-left text-gray-600">
                <th className="pb-2 font-semibold">Budget</th>
                <th className="pb-2 font-semibold text-right">Betrag</th>
                <th className="pb-2 font-semibold text-right">Ausgegeben</th>
                <th className="pb-2 font-semibold text-right">Verbleibend</th>
                <th className="pb-2 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {budgets.map((budget) => (
                <tr key={budget.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 text-gray-900 font-medium">{budget.budget_name}</td>
                  <td className="py-3 text-right text-gray-700">
                    €{budget.total_budget.toLocaleString('de-DE', {maximumFractionDigits: 0})}
                  </td>
                  <td className="py-3 text-right text-gray-700">
                    €{budget.spent_amount.toLocaleString('de-DE', {maximumFractionDigits: 0})}
                  </td>
                  <td className={`py-3 text-right font-medium ${budget.remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>
                    €{budget.remaining.toLocaleString('de-DE', {maximumFractionDigits: 0})}
                  </td>
                  <td className="py-3 text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      budget.spent_amount > budget.total_budget ? 'bg-red-100 text-red-800' :
                      budget.utilization > 75 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {budget.spent_amount > budget.total_budget ? 'Über' : 'Im Plan'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}