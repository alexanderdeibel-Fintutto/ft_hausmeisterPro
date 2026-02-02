import React, { useState, useEffect } from 'react';
import { supabase } from '../components/services/supabase';
import useAuth from '../components/useAuth';
import { useOrg } from '../components/contexts/OrgContext';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import BottomNav from '../components/hausmeister/BottomNav';
import BudgetManagementPanel from '../components/budget/BudgetManagementPanel';
import BudgetReportWidget from '../components/budget/BudgetReportWidget';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function BudgetManagement() {
  const { user } = useAuth();
  const { selectedOrgId } = useOrg();
  const navigate = useNavigate();
  const [buildings, setBuildings] = useState([]);
  const [selectedBuilding, setSelectedBuilding] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (selectedOrgId) {
      loadBuildings();
    }
  }, [selectedOrgId]);

  const loadBuildings = async () => {
    try {
      const { data } = await supabase
        .from('buildings')
        .select('id, name, street, house_number, city')
        .eq('org_id', selectedOrgId)
        .eq('status', 'active')
        .order('name');

      setBuildings(data || []);
      if (data && data.length > 0) {
        setSelectedBuilding(data[0].id);
      }
    } catch (error) {
      console.error('Error loading buildings:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Wird geladen...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <HausmeisterHeader />

      <div className="p-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Zurück
        </button>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">Budget Management</h1>
        <p className="text-gray-600 mb-6">Verwalten Sie Budgets und überwachen Sie Kosten</p>

        {/* Building Selector */}
        {buildings.length > 0 && (
          <Card className="p-4 mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Objekt wählen
            </label>
            <Select value={selectedBuilding} onValueChange={setSelectedBuilding}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {buildings.map(building => (
                  <SelectItem key={building.id} value={building.id}>
                    {building.name || `${building.street} ${building.house_number}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Card>
        )}

        {selectedBuilding && (
          <div className="space-y-6">
            {/* Budget Management Section */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Budgets</h2>
              <BudgetManagementPanel orgId={selectedOrgId} buildingId={selectedBuilding} />
            </Card>

            {/* Budget Report Section */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Budget Übersicht</h2>
              <BudgetReportWidget orgId={selectedOrgId} buildingId={selectedBuilding} />
            </Card>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}