import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import ReportGenerator from '../components/reports/ReportGenerator';
import AuthGuard from '../components/AuthGuard';
import { Loader2 } from 'lucide-react';

export default function ReportsPage() {
  const [user, setUser] = useState(null);
  const [orgId, setOrgId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      // Get user's primary organization
      const userData = await base44.entities.User.get(currentUser.id);
      if (userData.primary_org_id) {
        setOrgId(userData.primary_org_id);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8 text-gray-400" />
      </div>
    );
  }

  return (
    <AuthGuard>
      {orgId && <ReportGenerator orgId={orgId} />}
    </AuthGuard>
  );
}