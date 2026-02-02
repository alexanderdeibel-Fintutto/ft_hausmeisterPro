/**
 * Hook für Berechtigungen basierend auf Rolle
 */

import { useAccess } from './useAccess';
import {
  hasPermission,
  hasAllPermissions,
  hasAnyPermission,
  getPermissions,
  canInviteTeam,
  canInviteCustomers,
  canCreateBuildings,
  canManageSettings
} from '../services/permissions';

export function usePermissions() {
  const { role, loading } = useAccess();

  const check = (resource, action) => hasPermission(role, resource, action);
  const checkAll = (checks) => hasAllPermissions(role, checks);
  const checkAny = (checks) => hasAnyPermission(role, checks);

  return {
    role,
    loading,
    check,
    checkAll,
    checkAny,
    // Spezifische Checks
    canInviteTeam: canInviteTeam(role),
    canInviteCustomers: canInviteCustomers(role),
    canCreateBuildings: canCreateBuildings(role),
    canManageSettings: canManageSettings(role),
    // Alle Berechtigungen
    permissions: getPermissions(role)
  };
}

export default usePermissions;