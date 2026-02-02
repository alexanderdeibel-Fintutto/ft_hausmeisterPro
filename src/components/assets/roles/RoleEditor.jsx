import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import useAuth from '../../useAuth';

const DEFAULT_PERMISSIONS = {
    assets: { view: false, create: false, edit: false, delete: false, assign: false },
    maintenance: { view: false, create: false, edit: false, delete: false },
    reports: { view: false, export: false },
    settings: { view: false, edit: false },
    users: { view: false, manage_roles: false }
};

export default function RoleEditor({ open, onClose, role, orgId }) {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        name: '',
        display_name: '',
        description: '',
        permissions: DEFAULT_PERMISSIONS,
        is_active: true
    });

    useEffect(() => {
        if (role) {
            setFormData({
                name: role.name || '',
                display_name: role.display_name || '',
                description: role.description || '',
                permissions: role.permissions || DEFAULT_PERMISSIONS,
                is_active: role.is_active !== false
            });
        } else {
            setFormData({
                name: '',
                display_name: '',
                description: '',
                permissions: DEFAULT_PERMISSIONS,
                is_active: true
            });
        }
    }, [role]);

    const saveMutation = useMutation({
        mutationFn: async (data) => {
            if (role) {
                return await base44.entities.AssetRole.update(role.id, data);
            } else {
                return await base44.entities.AssetRole.create({
                    ...data,
                    org_id: orgId
                });
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['asset-roles'] });
            toast.success(role ? 'Rolle aktualisiert' : 'Rolle erstellt');
            onClose();
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.display_name || !formData.name) {
            toast.error('Bitte Name ausfüllen');
            return;
        }
        saveMutation.mutate(formData);
    };

    const togglePermission = (category, action) => {
        setFormData(prev => ({
            ...prev,
            permissions: {
                ...prev.permissions,
                [category]: {
                    ...prev.permissions[category],
                    [action]: !prev.permissions[category][action]
                }
            }
        }));
    };

    const setAllPermissions = (category, value) => {
        const updated = { ...formData.permissions[category] };
        Object.keys(updated).forEach(key => {
            updated[key] = value;
        });
        setFormData(prev => ({
            ...prev,
            permissions: {
                ...prev.permissions,
                [category]: updated
            }
        }));
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{role ? 'Rolle bearbeiten' : 'Neue Rolle erstellen'}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Rollenname (technisch)</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                placeholder="z.B. technician"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Anzeigename</Label>
                            <Input
                                value={formData.display_name}
                                onChange={(e) => setFormData({...formData, display_name: e.target.value})}
                                placeholder="z.B. Techniker"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Beschreibung</Label>
                        <Textarea
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            rows={2}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-semibold text-gray-900">Berechtigungen</h3>

                        {Object.entries(formData.permissions).map(([category, actions]) => (
                            <div key={category} className="border rounded-lg p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <h4 className="font-medium capitalize">{category}</h4>
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setAllPermissions(category, true)}
                                        >
                                            Alle
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setAllPermissions(category, false)}
                                        >
                                            Keine
                                        </Button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    {Object.entries(actions).map(([action, value]) => (
                                        <div key={action} className="flex items-center justify-between">
                                            <Label className="text-sm capitalize">{action}</Label>
                                            <Switch
                                                checked={value}
                                                onCheckedChange={() => togglePermission(category, action)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Label>Rolle aktiv</Label>
                            <Switch
                                checked={formData.is_active}
                                onCheckedChange={(checked) => setFormData({...formData, is_active: checked})}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Abbrechen
                        </Button>
                        <Button type="submit" disabled={saveMutation.isPending}>
                            {saveMutation.isPending ? 'Speichert...' : 'Speichern'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}