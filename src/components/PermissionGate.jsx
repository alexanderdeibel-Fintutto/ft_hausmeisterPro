/**
 * Permission Gate - Zeigt Inhalte nur bei bestimmten Berechtigungen
 */

import { useAccess } from './hooks/useAccess';

export default function PermissionGate({ 
  children, 
  require = null,
  fallback = null 
}) {
  const access = useAccess();

  // Check für spezifische Permissions
  if (require) {
    let hasPermission = false;

    switch (require) {
      case 'inviteTeam':
        hasPermission = access.canInviteTeam;
        break;
      case 'inviteCustomers':
        hasPermission = access.canInviteCustomers;
        break;
      case 'manageBuildings':
        hasPermission = access.canManageBuildings;
        break;
      case 'isOwner':
        hasPermission = access.isOwner;
        break;
      case 'isAdmin':
        hasPermission = access.isAdmin;
        break;
      case 'notViewer':
        hasPermission = !access.isViewer;
        break;
      default:
        hasPermission = false;
    }

    if (!hasPermission) {
      return fallback;
    }
  }

  return children;
}