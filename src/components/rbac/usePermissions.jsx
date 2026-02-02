import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useState, useEffect } from 'react';

export function usePermissions(teamId) {
    const [user, setUser] = useState(null);

    useEffect(() => {
        base44.auth.me().then(setUser).catch(() => {});
    }, []);

    const { data: userRoles = [] } = useQuery({
        queryKey: ['userRoles', teamId, user?.email],
        queryFn: () => base44.entities.UserRole.filter({ 
            team_id: teamId, 
            user_email: user.email 
        }),
        enabled: !!user && !!teamId
    });

    const { data: roles = [] } = useQuery({
        queryKey: ['roles', teamId],
        queryFn: () => base44.entities.Role.filter({ team_id: teamId }),
        enabled: !!teamId && userRoles.length > 0
    });

    const permissions = roles.reduce((acc, role) => {
        const userRole = userRoles.find(ur => ur.role_id === role.id);
        if (userRole) {
            // Merge permissions (OR logic - if any role grants permission, user has it)
            Object.keys(role.permissions).forEach(category => {
                if (!acc[category]) acc[category] = {};
                Object.keys(role.permissions[category]).forEach(perm => {
                    acc[category][perm] = acc[category][perm] || role.permissions[category][perm];
                });
            });
        }
        return acc;
    }, {});

    const hasPermission = (category, permission) => {
        return permissions[category]?.[permission] || false;
    };

    const canCreate = (category) => hasPermission(category, 'create');
    const canRead = (category) => hasPermission(category, 'read');
    const canUpdate = (category) => hasPermission(category, 'update');
    const canDelete = (category) => hasPermission(category, 'delete');

    return {
        permissions,
        hasPermission,
        canCreate,
        canRead,
        canUpdate,
        canDelete,
        isLoading: !user
    };
}