import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../components/contexts/OrgContext';
import useAuth from '../components/useAuth';
import { useAssetPermissions } from '../components/hooks/useAssetPermissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Users, Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import AssetPermissionGate from '../components/assets/AssetPermissionGate';
import RoleEditor from '../components/assets/roles/RoleEditor';
import UserRoleAssignment from '../components/assets/roles/UserRoleAssignment';

export default function AssetRoleManagement() {
    const { selectedOrgId } = useOrg();
    const { user } = useAuth();
    const { canManageRoles } = useAssetPermissions();
    const queryClient = useQueryClient();
    const [showRoleEditor, setShowRoleEditor] = useState(false);
    const [showUserAssignment, setShowUserAssignment] = useState(false);
    const [selectedRole, setSelectedRole] = useState(null);

    const { data: roles = [], isLoading } = useQuery({
        queryKey: ['asset-roles', selectedOrgId],
        queryFn: () => base44.entities.AssetRole.filter({ org_id: selectedOrgId }),
        enabled: !!selectedOrgId
    });

    const { data: userRoles = [] } = useQuery({
        queryKey: ['user-asset-roles-all', selectedOrgId],
        queryFn: () => base44.entities.UserAssetRole.filter({ org_id: selectedOrgId }),
        enabled: !!selectedOrgId
    });

    const deleteMutation = useMutation({
        mutationFn: (roleId) => base44.entities.AssetRole.delete(roleId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['asset-roles'] });
            toast.success('Rolle gelöscht');
        }
    });

    const getUserCountForRole = (roleId) => {
        return userRoles.filter(ur => ur.role_id === roleId && ur.is_active).length;
    };

    if (!canManageRoles) {
        return (
            <AssetPermissionGate category="users" action="manage_roles" />
        );
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-gray-600">Lade Rollen...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Rollen & Berechtigungen</h1>
                        <p className="text-gray-600 mt-1">Verwalten Sie Benutzerrollen für Asset-Management</p>
                    </div>
                    <div className="flex gap-2">
                        <Button onClick={() => setShowUserAssignment(true)} variant="outline">
                            <Users className="w-4 h-4 mr-2" />
                            Benutzer zuweisen
                        </Button>
                        <Button onClick={() => { setSelectedRole(null); setShowRoleEditor(true); }}>
                            <Plus className="w-4 h-4 mr-2" />
                            Neue Rolle
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {roles.map(role => (
                        <Card key={role.id} className={!role.is_active ? 'opacity-50' : ''}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-2">
                                        <Shield className="w-5 h-5 text-blue-600" />
                                        <CardTitle className="text-lg">{role.display_name}</CardTitle>
                                    </div>
                                    <Badge variant={role.is_active ? 'default' : 'secondary'}>
                                        {role.is_active ? 'Aktiv' : 'Inaktiv'}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-sm text-gray-600">{role.description}</p>

                                <div className="space-y-2">
                                    <div className="text-sm font-medium text-gray-700">Berechtigungen:</div>
                                    <div className="space-y-1">
                                        {role.permissions && Object.entries(role.permissions).map(([category, actions]) => (
                                            <div key={category} className="text-xs">
                                                <span className="font-medium capitalize">{category}:</span>{' '}
                                                {Object.entries(actions)
                                                    .filter(([, value]) => value)
                                                    .map(([action]) => action)
                                                    .join(', ') || 'Keine'}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center gap-1 text-sm text-gray-600">
                                    <Users className="w-4 h-4" />
                                    {getUserCountForRole(role.id)} Benutzer
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <Button 
                                        size="sm" 
                                        variant="outline"
                                        onClick={() => { setSelectedRole(role); setShowRoleEditor(true); }}
                                    >
                                        <Edit className="w-3 h-3 mr-1" />
                                        Bearbeiten
                                    </Button>
                                    <Button 
                                        size="sm" 
                                        variant="outline"
                                        className="text-red-600"
                                        onClick={() => {
                                            if (confirm('Rolle wirklich löschen?')) {
                                                deleteMutation.mutate(role.id);
                                            }
                                        }}
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {roles.length === 0 && (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Keine Rollen definiert</h3>
                            <p className="text-gray-600 mb-4">Erstellen Sie Ihre erste Rolle</p>
                            <Button onClick={() => setShowRoleEditor(true)}>
                                <Plus className="w-4 h-4 mr-2" />
                                Rolle erstellen
                            </Button>
                        </CardContent>
                    </Card>
                )}

                <RoleEditor
                    open={showRoleEditor}
                    onClose={() => { setShowRoleEditor(false); setSelectedRole(null); }}
                    role={selectedRole}
                    orgId={selectedOrgId}
                />

                <UserRoleAssignment
                    open={showUserAssignment}
                    onClose={() => setShowUserAssignment(false)}
                    orgId={selectedOrgId}
                    roles={roles}
                />
            </div>
        </div>
    );
}