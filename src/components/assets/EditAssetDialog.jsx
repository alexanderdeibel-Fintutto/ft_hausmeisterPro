import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import useAuth from '../useAuth';
import { useOrg } from '../contexts/OrgContext';
import { useAssetPermissions } from '../hooks/useAssetPermissions';
import { logAssetChange } from './AssetHistoryTracker';
import CustomFieldsRenderer from './CustomFieldsRenderer';

export default function EditAssetDialog({ asset, open, onClose }) {
    const { user } = useAuth();
    const { selectedOrgId } = useOrg();
    const { canEditAssets } = useAssetPermissions();
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({});
    const [customFields, setCustomFields] = useState({});

    useEffect(() => {
        if (asset) {
            setFormData({
                name: asset.name || '',
                asset_type: asset.asset_type || 'tool',
                manufacturer: asset.manufacturer || '',
                model: asset.model || '',
                serial_number: asset.serial_number || '',
                status: asset.status || 'available',
                condition: asset.condition || 'good',
                current_location: asset.current_location || '',
                notes: asset.notes || ''
            });
            setCustomFields(asset.custom_fields || {});
        }
    }, [asset]);

    const updateMutation = useMutation({
        mutationFn: (data) => base44.entities.Asset.update(asset.id, {
            ...data,
            custom_fields: customFields
        }),
        onSuccess: async (_, variables) => {
            // Log changes
            const changes = Object.entries(variables).filter(([key, value]) => 
                asset[key] !== value
            );

            for (const [fieldName, newValue] of changes) {
                let changeType = 'updated';
                if (fieldName === 'status') changeType = 'status_changed';
                if (fieldName === 'current_location') changeType = 'location_changed';
                if (fieldName === 'condition') changeType = 'condition_changed';

                await logAssetChange({
                    orgId: selectedOrgId,
                    assetId: asset.id,
                    changeType,
                    fieldName,
                    oldValue: asset[fieldName],
                    newValue,
                    userId: user.id
                });
            }

            queryClient.invalidateQueries({ queryKey: ['asset', asset.id] });
            queryClient.invalidateQueries({ queryKey: ['assets'] });
            queryClient.invalidateQueries({ queryKey: ['asset-history', asset.id] });
            toast.success('Asset aktualisiert');
            onClose();
        },
        onError: (error) => {
            toast.error('Fehler: ' + error.message);
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        updateMutation.mutate(formData);
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Asset bearbeiten</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Name</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Typ</Label>
                            <Select value={formData.asset_type} onValueChange={(value) => setFormData({...formData, asset_type: value})}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="tool">Werkzeug</SelectItem>
                                    <SelectItem value="equipment">Gerät</SelectItem>
                                    <SelectItem value="vehicle">Fahrzeug</SelectItem>
                                    <SelectItem value="appliance">Anlage</SelectItem>
                                    <SelectItem value="other">Sonstiges</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Status</Label>
                            <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="available">Verfügbar</SelectItem>
                                    <SelectItem value="in_use">Im Einsatz</SelectItem>
                                    <SelectItem value="maintenance">Wartung</SelectItem>
                                    <SelectItem value="broken">Defekt</SelectItem>
                                    <SelectItem value="retired">Ausgemustert</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Zustand</Label>
                            <Select value={formData.condition} onValueChange={(value) => setFormData({...formData, condition: value})}>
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
                            <Label>Standort</Label>
                            <Input
                                value={formData.current_location}
                                onChange={(e) => setFormData({...formData, current_location: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Notizen</Label>
                        <Textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({...formData, notes: e.target.value})}
                            rows={3}
                        />
                    </div>

                    <CustomFieldsRenderer
                        orgId={selectedOrgId}
                        values={customFields}
                        onChange={setCustomFields}
                    />

                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Abbrechen
                        </Button>
                        <Button type="submit" disabled={updateMutation.isPending || !canEditAssets}>
                            {updateMutation.isPending ? 'Wird gespeichert...' : 'Speichern'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}