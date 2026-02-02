import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../contexts/OrgContext';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import useAuth from '../useAuth';
import { useAssetPermissions } from '../hooks/useAssetPermissions';
import { logAssetChange } from './AssetHistoryTracker';
import CustomFieldsRenderer from './CustomFieldsRenderer';

export default function CreateAssetDialog({ open, onClose }) {
    const { selectedOrgId } = useOrg();
    const { user } = useAuth();
    const { canCreateAssets } = useAssetPermissions();
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        name: '',
        asset_type: 'tool',
        manufacturer: '',
        model: '',
        serial_number: '',
        purchase_date: '',
        purchase_price: '',
        status: 'available',
        condition: 'good',
        current_location: '',
        notes: ''
    });
    const [customFields, setCustomFields] = useState({});

    const createMutation = useMutation({
        mutationFn: async (data) => {
            return await base44.entities.Asset.create({
                ...data,
                org_id: selectedOrgId,
                purchase_price: data.purchase_price ? parseFloat(data.purchase_price) : null,
                current_value: data.purchase_price ? parseFloat(data.purchase_price) : null,
                custom_fields: customFields
            });
        },
        onSuccess: async (createdAsset) => {
            // Log creation
            await logAssetChange({
                orgId: selectedOrgId,
                assetId: createdAsset.id,
                changeType: 'created',
                description: `Asset "${createdAsset.name}" wurde erstellt`,
                userId: user.id
            });

            queryClient.invalidateQueries({ queryKey: ['assets'] });
            toast.success('Asset erfolgreich erstellt');
            onClose();
            setFormData({
                name: '',
                asset_type: 'tool',
                manufacturer: '',
                model: '',
                serial_number: '',
                purchase_date: '',
                purchase_price: '',
                status: 'available',
                condition: 'good',
                current_location: '',
                notes: ''
            });
        },
        onError: (error) => {
            toast.error('Fehler beim Erstellen: ' + error.message);
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name) {
            toast.error('Bitte Namen eingeben');
            return;
        }
        createMutation.mutate(formData);
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Neues Asset hinzufügen</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Name *</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                placeholder="z.B. Bohrmaschine Makita"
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
                            <Label>Hersteller</Label>
                            <Input
                                value={formData.manufacturer}
                                onChange={(e) => setFormData({...formData, manufacturer: e.target.value})}
                                placeholder="z.B. Makita"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Modell</Label>
                            <Input
                                value={formData.model}
                                onChange={(e) => setFormData({...formData, model: e.target.value})}
                                placeholder="z.B. HP2050"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Seriennummer</Label>
                            <Input
                                value={formData.serial_number}
                                onChange={(e) => setFormData({...formData, serial_number: e.target.value})}
                                placeholder="z.B. 123456789"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Kaufdatum</Label>
                            <Input
                                type="date"
                                value={formData.purchase_date}
                                onChange={(e) => setFormData({...formData, purchase_date: e.target.value})}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Kaufpreis (EUR)</Label>
                            <Input
                                type="number"
                                step="0.01"
                                value={formData.purchase_price}
                                onChange={(e) => setFormData({...formData, purchase_price: e.target.value})}
                                placeholder="0.00"
                            />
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
                                placeholder="z.B. Werkstatt, Lager A"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Notizen</Label>
                        <Textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({...formData, notes: e.target.value})}
                            placeholder="Zusätzliche Informationen..."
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
                        <Button type="submit" disabled={createMutation.isPending || !canCreateAssets}>
                            {createMutation.isPending ? 'Wird erstellt...' : 'Asset erstellen'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}