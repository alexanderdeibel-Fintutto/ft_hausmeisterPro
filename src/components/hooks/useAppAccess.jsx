import { useState, useEffect } from 'react';
import useAuth from '../useAuth';
import { checkAppAccess } from '../services/accessCheck';

export default function useAppAccess() {
  const { user } = useAuth();
  const [access, setAccess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user?.id) {
      checkAccess();
    } else {
      setLoading(false);
    }
  }, [user?.id]);

  async function checkAccess() {
    try {
      setLoading(true);
      const data = await checkAppAccess(user.id);
      setAccess(data);
    } catch (err) {
      console.error('Access check error:', err);
      setError(err.message);
      setAccess(null);
    } finally {
      setLoading(false);
    }
  }

  return {
    access,
    loading,
    error,
    refresh: checkAccess,
    // Convenience properties
    accessType: access?.accessType,
    isOwner: access?.roles?.includes('owner'),
    isAdmin: access?.roles?.includes('admin'),
    isHausmeister: access?.roles?.includes('hausmeister'),
    isTeamMember: access?.roles?.includes('team_member'),
    isCustomerViewer: access?.roles?.includes('customer_viewer'),
    viewOnly: access?.accessType === 'customer_viewer',
    hausmeisterOrgs: access?.hausmeisterOrgs || [],
    teamOrgs: access?.teamOrgs || [],
    canInviteTeam: access?.canInviteTeam,
    canInviteCustomers: access?.canInviteCustomers,
    myBuildings: access?.myBuildings || []
  };
}