import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../contexts/OrgContext';
import useAuth from '../useAuth';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

export default function AssignAssetDialog({ asset, open, onClose }) {
    const { selectedOrgId } = useOrg();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        assigned_to: '',
        purpose: '',
        location: '',
        condition_at_checkout: asset?.condition || 'good',
        notes: ''
    });

    const { data: users = [] } = useQuery({
        queryKey: ['users-for-assignment'],
        queryFn: () => base44.entities.User.list()
    });

    const assignMutation = useMutation({
        mutationFn: async (data) => {
            const oldLocation = asset.current_location;
            const oldAssignee = asset.assigned_to;

            const assignment = await base44.entities.AssetAssignment.create({
                ...data,
                org_id: selectedOrgId,
                asset_id: asset.id,
                assigned_by: user.id,
                assigned_at: new Date().toISOString()
            });

            await base44.entities.Asset.update(asset.id, {
                status: 'in_use',
                assigned_to: data.assigned_to,
                assigned_at: new Date().toISOString(),
                current_location: data.location || asset.current_location
            });

            // Log assignment history
            await base44.entities.AssetHistory.create({
                org_id: selectedOrgId,
                asset_id: asset.id,
                change_type: 'assigned',
                field_name: 'Zuweisung',
                old_value: oldAssignee || 'Nicht zugewiesen',
                new_value: data.assigned_to,
                changed_by: user.id,
                changed_at: new Date().toISOString(),
                description: `Asset zugewiesen an ${data.assigned_to}${data.purpose ? ` für: ${data.purpose}` : ''}`
            });

            // Log location change if location changed
            if (data.location && data.location !== oldLocation) {
                await base44.entities.AssetHistory.create({
                    org_id: selectedOrgId,
                    asset_id: asset.id,
                    change_type: 'location_changed',
                    field_name: 'Standort',
                    old_value: oldLocation || 'Nicht gesetzt',
                    new_value: data.location,
                    changed_by: user.id,
                    changed_at: new Date().toISOString(),
                    description: `Standort geändert zu: ${data.location}`
                });
            }

            return assignment;
        },
        onSuccess: async (assignment) => {
            queryClient.invalidateQueries({ queryKey: ['asset', asset.id] });
            queryClient.invalidateQueries({ queryKey: ['assets'] });
            queryClient.invalidateQueries({ queryKey: ['asset-history'] });
            queryClient.invalidateQueries({ queryKey: ['asset-location-history'] });
            
            // Send push notification
            try {
                await base44.functions.invoke('sendAssetAssignmentNotification', {
                    assetId: asset.id,
                    assignedToEmail: assignment.assigned_to,
                    purpose: assignment.purpose,
                    assignedBy: user.full_name || user.email
                });
            } catch (error) {
                console.error('Failed to send notification:', error);
            }
            
            toast.success('Asset zugewiesen');
            onClose();
        },
        onError: (error) => {
            toast.error('Fehler: ' + error.message);
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.assigned_to) {
            toast.error('Bitte Mitarbeiter auswählen');
            return;
        }
        assignMutation.mutate(formData);
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Asset zuweisen - {asset?.name}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Mitarbeiter *</Label>
                        <Select value={formData.assigned_to} onValueChange={(value) => setFormData({...formData, assigned_to: value})}>
                            <SelectTrigger>
                                <SelectValue placeholder="Mitarbeiter wählen" />
                            </SelectTrigger>
                            <SelectContent>
                                {users.map(u => (
                                    <SelectItem key={u.id} value={u.email}>
                                        {u.full_name || u.email}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Standort</Label>
                        <Input
                            value={formData.location}
                            onChange={(e) => setFormData({...formData, location: e.target.value})}
                            placeholder="z.B. Gebäude A, Raum 102"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Verwendungszweck</Label>
                        <Input
                            value={formData.purpose}
                            onChange={(e) => setFormData({...formData, purpose: e.target.value})}
                            placeholder="z.B. Wartung Gebäude A"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Zustand bei Ausgabe</Label>
                        <Select value={formData.condition_at_checkout} onValueChange={(value) => setFormData({...formData, condition_at_checkout: value})}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="excellent">Ausgezeichnet</SelectItem>
                                <SelectItem value="good">Gut</SelectItem>
                                <SelectItem value="fair">Befriedigend</SelectItem>
                                <SelectItem value="poor">Schlecht</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Notizen</Label>
                        <Textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({...formData, notes: e.target.value})}
                            rows={2}
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Abbrechen
                        </Button>
                        <Button type="submit" disabled={assignMutation.isPending}>
                            {assignMutation.isPending ? 'Wird zugewiesen...' : 'Zuweisen'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}