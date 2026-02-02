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
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useOfflineAssets } from '../hooks/useOfflineAssets';
import { logAssetChange } from './AssetHistoryTracker';

export default function MaintenanceDialog({ asset, open, onClose }) {
    const { selectedOrgId } = useOrg();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const { isOnline, queueMaintenance } = useOfflineAssets(selectedOrgId);
    const [formData, setFormData] = useState({
        maintenance_type: 'routine',
        description: '',
        duration_minutes: '',
        cost: '',
        condition_before: asset?.condition || 'good',
        condition_after: 'good',
        notes: '',
        next_maintenance_date: ''
    });

    const createMutation = useMutation({
        mutationFn: async (data) => {
            const maintenance = await base44.entities.AssetMaintenance.create({
                ...data,
                org_id: selectedOrgId,
                asset_id: asset.id,
                performed_by: user.id,
                performed_at: new Date().toISOString(),
                duration_minutes: data.duration_minutes ? parseInt(data.duration_minutes) : null,
                cost: data.cost ? parseFloat(data.cost) : null
            });

            // Berechne nächstes Wartungsdatum bei wiederkehrendem Plan
            let nextMaintenanceDate = data.next_maintenance_date || null;
            if (asset.maintenance_recurrence_enabled && asset.maintenance_recurrence_type && !data.next_maintenance_date) {
                const today = new Date();
                let nextDate = new Date(today);

                switch (asset.maintenance_recurrence_type) {
                    case 'daily':
                        nextDate.setDate(today.getDate() + 1);
                        break;
                    case 'weekly':
                        nextDate.setDate(today.getDate() + 7);
                        break;
                    case 'monthly':
                        nextDate.setMonth(today.getMonth() + 1);
                        break;
                    case 'quarterly':
                        nextDate.setMonth(today.getMonth() + 3);
                        break;
                    case 'semi_annual':
                        nextDate.setMonth(today.getMonth() + 6);
                        break;
                    case 'annual':
                        nextDate.setFullYear(today.getFullYear() + 1);
                        break;
                }

                nextMaintenanceDate = nextDate.toISOString().split('T')[0];
            }

            // Update asset
            await base44.entities.Asset.update(asset.id, {
                condition: data.condition_after,
                last_maintenance_date: new Date().toISOString().split('T')[0],
                next_maintenance_date: nextMaintenanceDate,
                status: 'available'
            });

            // Log maintenance to history
            await logAssetChange({
                orgId: selectedOrgId,
                assetId: asset.id,
                changeType: 'maintenance_performed',
                description: `${data.maintenance_type} durchgeführt: ${data.description}`,
                userId: user.id,
                metadata: {
                    maintenance_id: maintenance.id,
                    cost: data.cost,
                    duration_minutes: data.duration_minutes
                }
            });

            return maintenance;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['asset', asset.id] });
            queryClient.invalidateQueries({ queryKey: ['assetMaintenance', asset.id] });
            queryClient.invalidateQueries({ queryKey: ['asset-history', asset.id] });
            toast.success('Wartung erfolgreich erfasst');
            onClose();
            setFormData({
                maintenance_type: 'routine',
                description: '',
                duration_minutes: '',
                cost: '',
                condition_before: asset?.condition || 'good',
                condition_after: 'good',
                notes: '',
                next_maintenance_date: ''
            });
        },
        onError: (error) => {
            toast.error('Fehler: ' + error.message);
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.description) {
            toast.error('Bitte Beschreibung eingeben');
            return;
        }

        // If offline, queue for later sync
        if (!isOnline) {
            // Calculate next maintenance date if needed
            let nextMaintenanceDate = formData.next_maintenance_date || null;
            if (asset.maintenance_recurrence_enabled && asset.maintenance_recurrence_type && !formData.next_maintenance_date) {
                const today = new Date();
                let nextDate = new Date(today);

                switch (asset.maintenance_recurrence_type) {
                    case 'daily':
                        nextDate.setDate(today.getDate() + 1);
                        break;
                    case 'weekly':
                        nextDate.setDate(today.getDate() + 7);
                        break;
                    case 'monthly':
                        nextDate.setMonth(today.getMonth() + 1);
                        break;
                    case 'quarterly':
                        nextDate.setMonth(today.getMonth() + 3);
                        break;
                    case 'semi_annual':
                        nextDate.setMonth(today.getMonth() + 6);
                        break;
                    case 'annual':
                        nextDate.setFullYear(today.getFullYear() + 1);
                        break;
                }

                nextMaintenanceDate = nextDate.toISOString().split('T')[0];
            }

            const offlineData = {
                ...formData,
                org_id: selectedOrgId,
                asset_id: asset.id,
                performed_by: user.id,
                performed_at: new Date().toISOString(),
                duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : null,
                cost: formData.cost ? parseFloat(formData.cost) : null,
                condition_after: formData.condition_after,
                next_maintenance_date: nextMaintenanceDate
            };

            queueMaintenance(offlineData);
            onClose();
            setFormData({
                maintenance_type: 'routine',
                description: '',
                duration_minutes: '',
                cost: '',
                condition_before: asset?.condition || 'good',
                condition_after: 'good',
                notes: '',
                next_maintenance_date: ''
            });
            return;
        }

        createMutation.mutate(formData);
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Wartung durchführen - {asset?.name}</DialogTitle>
                </DialogHeader>

                {!isOnline && (
                    <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-800">
                        <strong>Offline-Modus:</strong> Wartung wird lokal gespeichert und bei Wiederverbindung synchronisiert.
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Wartungsart</Label>
                            <Select value={formData.maintenance_type} onValueChange={(value) => setFormData({...formData, maintenance_type: value})}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="routine">Routine</SelectItem>
                                    <SelectItem value="repair">Reparatur</SelectItem>
                                    <SelectItem value="inspection">Inspektion</SelectItem>
                                    <SelectItem value="calibration">Kalibrierung</SelectItem>
                                    <SelectItem value="cleaning">Reinigung</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Dauer (Minuten)</Label>
                            <Input
                                type="number"
                                value={formData.duration_minutes}
                                onChange={(e) => setFormData({...formData, duration_minutes: e.target.value})}
                                placeholder="z.B. 30"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Kosten (EUR)</Label>
                            <Input
                                type="number"
                                step="0.01"
                                value={formData.cost}
                                onChange={(e) => setFormData({...formData, cost: e.target.value})}
                                placeholder="0.00"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Nächste Wartung</Label>
                            <Input
                                type="date"
                                value={formData.next_maintenance_date}
                                onChange={(e) => setFormData({...formData, next_maintenance_date: e.target.value})}
                            />
                            {asset?.maintenance_recurrence_enabled && !formData.next_maintenance_date && (
                                <p className="text-xs text-blue-600">
                                    Wird automatisch berechnet ({asset.maintenance_recurrence_type})
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label>Zustand vorher</Label>
                            <Select value={formData.condition_before} onValueChange={(value) => setFormData({...formData, condition_before: value})}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="excellent">Ausgezeichnet</SelectItem>
                                    <SelectItem value="good">Gut</SelectItem>
                                    <SelectItem value="fair">Befriedigend</SelectItem>
                                    <SelectItem value="poor">Schlecht</SelectItem>
                                    <SelectItem value="defective">Defekt</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Zustand nachher</Label>
                            <Select value={formData.condition_after} onValueChange={(value) => setFormData({...formData, condition_after: value})}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="excellent">Ausgezeichnet</SelectItem>
                                    <SelectItem value="good">Gut</SelectItem>
                                    <SelectItem value="fair">Befriedigend</SelectItem>
                                    <SelectItem value="poor">Schlecht</SelectItem>
                                    <SelectItem value="defective">Defekt</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Beschreibung *</Label>
                        <Textarea
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            placeholder="Was wurde gemacht?"
                            rows={3}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Zusätzliche Notizen</Label>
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
                        <Button type="submit" disabled={createMutation.isPending}>
                            {createMutation.isPending ? 'Wird gespeichert...' : 'Wartung erfassen'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}