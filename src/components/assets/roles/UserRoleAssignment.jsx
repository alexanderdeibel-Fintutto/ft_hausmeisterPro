import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import useAuth from '../../useAuth';
import { X } from 'lucide-react';

export default function UserRoleAssignment({ open, onClose, orgId, roles }) {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [selectedUserId, setSelectedUserId] = useState('');
    const [selectedRoleId, setSelectedRoleId] = useState('');

    const { data: users = [] } = useQuery({
        queryKey: ['users-for-roles'],
        queryFn: () => base44.entities.User.list()
    });

    const { data: userRoles = [] } = useQuery({
        queryKey: ['user-asset-roles-all', orgId],
        queryFn: () => base44.entities.UserAssetRole.filter({ org_id: orgId }),
        enabled: !!orgId
    });

    const assignMutation = useMutation({
        mutationFn: async (data) => {
            return await base44.entities.UserAssetRole.create({
                org_id: orgId,
                user_id: data.userId,
                role_id: data.roleId,
                assigned_by: user.id,
                assigned_at: new Date().toISOString(),
                is_active: true
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user-asset-roles'] });
            toast.success('Rolle zugewiesen');
            setSelectedUserId('');
            setSelectedRoleId('');
        }
    });

    const removeMutation = useMutation({
        mutationFn: (assignmentId) => base44.entities.UserAssetRole.delete(assignmentId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user-asset-roles'] });
            toast.success('Rolle entfernt');
        }
    });

    const handleAssign = () => {
        if (!selectedUserId || !selectedRoleId) {
            toast.error('Bitte Benutzer und Rolle auswählen');
            return;
        }

        // Check if already assigned
        const existing = userRoles.find(
            ur => ur.user_id === selectedUserId && ur.role_id === selectedRoleId && ur.is_active
        );
        if (existing) {
            toast.error('Rolle bereits zugewiesen');
            return;
        }

        assignMutation.mutate({ userId: selectedUserId, roleId: selectedRoleId });
    };

    const getRoleName = (roleId) => {
        const role = roles.find(r => r.id === roleId);
        return role?.display_name || 'Unbekannt';
    };

    const getUserName = (userId) => {
        const user = users.find(u => u.id === userId);
        return user?.full_name || user?.email || 'Unbekannt';
    };

    const userRoleMap = userRoles.filter(ur => ur.is_active).reduce((acc, ur) => {
        if (!acc[ur.user_id]) acc[ur.user_id] = [];
        acc[ur.user_id].push(ur);
        return acc;
    }, {});

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Benutzerrollen zuweisen</DialogTitle>
                </DialogHeader>

                <div className="space-y-6">
                    <div className="border rounded-lg p-4 space-y-4">
                        <h3 className="font-medium">Neue Zuweisung</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Benutzer</Label>
                                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Benutzer wählen" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {users.map(user => (
                                            <SelectItem key={user.id} value={user.id}>
                                                {user.full_name || user.email}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Rolle</Label>
                                <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Rolle wählen" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {roles.filter(r => r.is_active).map(role => (
                                            <SelectItem key={role.id} value={role.id}>
                                                {role.display_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <Button onClick={handleAssign} disabled={assignMutation.isPending}>
                            Zuweisen
                        </Button>
                    </div>

                    <div className="space-y-3">
                        <h3 className="font-medium">Aktuelle Zuweisungen</h3>
                        {Object.keys(userRoleMap).length === 0 ? (
                            <p className="text-gray-600 text-center py-4">Keine Zuweisungen</p>
                        ) : (
                            <div className="space-y-2">
                                {Object.entries(userRoleMap).map(([userId, assignments]) => (
                                    <div key={userId} className="border rounded-lg p-3">
                                        <div className="font-medium text-gray-900 mb-2">
                                            {getUserName(userId)}
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {assignments.map(assignment => (
                                                <Badge key={assignment.id} variant="secondary" className="gap-1">
                                                    {getRoleName(assignment.role_id)}
                                                    <button
                                                        onClick={() => removeMutation.mutate(assignment.id)}
                                                        className="ml-1 hover:bg-red-100 rounded-full p-0.5"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end">
                        <Button variant="outline" onClick={onClose}>
                            Schließen
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}