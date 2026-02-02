import React, { useState, useEffect } from 'react';
import { supabase } from '../components/services/supabase';
import useAuth from '../components/useAuth';
import { useOrg } from '../components/contexts/OrgContext';
import { Card } from '@/components/ui/card';
import { Users, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import GroupMessaging from '../components/tenant/GroupMessaging';
import BroadcastMessaging from '../components/caretaker/BroadcastMessaging';

export default function GroupMessages() {
  const { user } = useAuth();
  const { selectedOrgId } = useOrg();
  const [loading, setLoading] = useState(true);
  const [buildingId, setBuildingId] = useState(null);
  const [userRole, setUserRole] = useState('tenant');

  useEffect(() => {
    loadUserData();
  }, [user?.email, selectedOrgId]);

  const loadUserData = async () => {
    try {
      setLoading(true);

      // Prüfe ob Mieter oder Hausmeister
      const { data: tenant } = await supabase
        .from('tenants')
        .select('unit:units(building_id)')
        .eq('email', user.email)
        .maybeSingle();

      if (tenant?.unit?.building_id) {
        setBuildingId(tenant.unit.building_id);
        setUserRole('tenant');
        return;
      }

      // Prüfe ob Hausmeister
      const { data: caretaker } = await supabase
        .from('user_profiles')
        .select('primary_org')
        .eq('email', user.email)
        .maybeSingle();

      if (caretaker?.primary_org) {
        // Für Hausmeister - hole erste Gebäude aus Org
        const { data: orgBuildings } = await supabase
          .from('buildings')
          .select('id')
          .eq('org_id', caretaker.primary_org)
          .limit(1)
          .single();

        if (orgBuildings?.id) {
          setBuildingId(orgBuildings.id);
          setUserRole('caretaker');
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      toast.error('Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="animate-pulse text-gray-600">Wird geladen...</div>
      </div>
    );
  }

  if (!buildingId) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <Card className="p-8 max-w-md text-center">
          <p className="text-gray-600 mb-4">Gebäude nicht gefunden</p>
          <p className="text-sm text-gray-500">Kontaktieren Sie den Administrator</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-20">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Building2 className="w-8 h-8 text-blue-600" />
            Gebäude-Ankündigungen
          </h1>
          <p className="text-gray-600 mt-2">
            Kommunikation mit allen Mietern und dem Hausmeister
          </p>
        </div>

        {/* Messages */}
        <GroupMessaging buildingId={buildingId} currentUserEmail={user.email} />

        {/* Broadcast Panel für Hausmeister */}
        {userRole === 'caretaker' && (
          <BroadcastMessaging buildingId={buildingId} orgId={selectedOrgId} />
        )}

        {/* Info */}
        <Card className="p-4 bg-blue-50 border-blue-200">
          <p className="text-sm text-blue-900">
            <strong>💡 Hinweis:</strong> {
              userRole === 'caretaker'
                ? 'Als Hausmeister können Sie wichtige Ankündigungen und Benachrichtigungen an alle Mieter senden. Nutzen Sie die Dringlichkeitsstufen weise.'
                : 'Sie können hier mit anderen Mietern und dem Hausmeister über gebäudebezogene Themen diskutieren.'
            }
          </p>
        </Card>
      </div>
    </div>
  );
}