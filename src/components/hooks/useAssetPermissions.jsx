import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../contexts/OrgContext';
import useAuth from '../useAuth';

export function useAssetPermissions() {
    const { user } = useAuth();
    const { selectedOrgId } = useOrg();

    // Check if user is app admin
    const isAppAdmin = user?.role === 'admin';

    // Fetch user's asset roles
    const { data: userRoles = [], isLoading } = useQuery({
        queryKey: ['user-asset-roles', user?.id, selectedOrgId],
        queryFn: async () => {
            if (!user?.id || !selectedOrgId) return [];
            const roles = await base44.entities.UserAssetRole.filter({
                user_id: user.id,
                org_id: selectedOrgId,
                is_active: true
            });
            return roles;
        },
        enabled: !!user?.id && !!selectedOrgId
    });

    // Fetch role details
    const { data: roleDetails = [] } = useQuery({
        queryKey: ['asset-roles', userRoles],
        queryFn: async () => {
            if (userRoles.length === 0) return [];
            const roleIds = userRoles.map(ur => ur.role_id);
            const roles = await Promise.all(
                roleIds.map(id => base44.entities.AssetRole.get(id))
            );
            return roles.filter(r => r && r.is_active);
        },
        enabled: userRoles.length > 0
    });

    // Aggregate permissions from all roles
    const permissions = roleDetails.reduce((acc, role) => {
        if (!role.permissions) return acc;
        
        Object.keys(role.permissions).forEach(category => {
            if (!acc[category]) acc[category] = {};
            Object.keys(role.permissions[category]).forEach(action => {
                // If any role grants permission, user has it
                acc[category][action] = acc[category][action] || role.permissions[category][action];
            });
        });
        
        return acc;
    }, {});

    // Helper functions
    const hasPermission = (category, action) => {
        // App admins have all permissions
        if (isAppAdmin) return true;
        return permissions[category]?.[action] || false;
    };

    const canViewAssets = () => hasPermission('assets', 'view');
    const canCreateAssets = () => hasPermission('assets', 'create');
    const canEditAssets = () => hasPermission('assets', 'edit');
    const canDeleteAssets = () => hasPermission('assets', 'delete');
    const canAssignAssets = () => hasPermission('assets', 'assign');

    const canViewMaintenance = () => hasPermission('maintenance', 'view');
    const canCreateMaintenance = () => hasPermission('maintenance', 'create');
    const canEditMaintenance = () => hasPermission('maintenance', 'edit');
    const canDeleteMaintenance = () => hasPermission('maintenance', 'delete');

    const canViewReports = () => hasPermission('reports', 'view');
    const canExportReports = () => hasPermission('reports', 'export');

    const canViewSettings = () => hasPermission('settings', 'view');
    const canEditSettings = () => hasPermission('settings', 'edit');

    const canViewUsers = () => hasPermission('users', 'view');
    const canManageRoles = () => hasPermission('users', 'manage_roles');

    return {
        isLoading,
        isAppAdmin,
        permissions,
        hasPermission,
        // Assets
        canViewAssets,
        canCreateAssets,
        canEditAssets,
        canDeleteAssets,
        canAssignAssets,
        // Maintenance
        canViewMaintenance,
        canCreateMaintenance,
        canEditMaintenance,
        canDeleteMaintenance,
        // Reports
        canViewReports,
        canExportReports,
        // Settings
        canViewSettings,
        canEditSettings,
        // Users
        canViewUsers,
        canManageRoles,
        // Roles info
        userRoles,
        roleDetails
    };
}