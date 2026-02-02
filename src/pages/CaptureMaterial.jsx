import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../components/services/supabase';
import useAuth from '../components/useAuth';
import { useOrg } from '../components/contexts/OrgContext';
import useOfflineStorage from '../components/hooks/useOfflineStorage';
import syncQueue from '../components/services/sync-queue';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import BottomNav from '../components/hausmeister/BottomNav';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { KIFloatingButton } from '../components/integrations/ki';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Wifi } from 'lucide-react';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';

export default function CaptureMaterial() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { selectedOrgId } = useOrg();
    const { isOnline, storage } = useOfflineStorage();
    
    const [formData, setFormData] = useState({
        building_id: '',
        material_name: '',
        material_category: 'bau',
        quantity: '',
        unit: 'stueck',
        unit_price: '',
        supplier: '',
        notes: ''
    });
    const [saving, setSaving] = useState(false);

    const categories = [
        { value: 'elektro', label: 'Elektro' },
        { value: 'sanitaer', label: 'Sanitär' },
        { value: 'garten', label: 'Garten' },
        { value: 'bau', label: 'Bau' },
        { value: 'reinigung', label: 'Reinigung' },
        { value: 'sonstiges', label: 'Sonstiges' }
    ];

    const units = [
        { value: 'stueck', label: 'Stück' },
        { value: 'meter', label: 'Meter' },
        { value: 'liter', label: 'Liter' },
        { value: 'kg', label: 'kg' }
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.material_name || !formData.quantity) {
            toast.error('Bitte Material und Menge angeben');
            return;
        }

        try {
            setSaving(true);

            const materialData = {
                org_id: selectedOrgId,
                building_id: formData.building_id || null,
                material_name: formData.material_name,
                material_category: formData.material_category,
                quantity: parseFloat(formData.quantity),
                unit: formData.unit,
                unit_price: formData.unit_price ? parseFloat(formData.unit_price) : null,
                total_price: formData.quantity && formData.unit_price 
                    ? parseFloat(formData.quantity) * parseFloat(formData.unit_price)
                    : null,
                supplier: formData.supplier || null,
                notes: formData.notes,
                recorded_by: user?.email,
                created_at: new Date().toISOString()
            };

            if (isOnline) {
                const { error } = await supabase
                    .from('materials_used')
                    .insert([materialData]);

                if (error) throw error;
                toast.success('Material erfasst!');
            } else {
                // Offline: Lokale Speicherung + Queue
                const localId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                const offlineEntry = { id: localId, ...materialData };
                
                await storage.put('materials', offlineEntry);
                
                await syncQueue.addToQueue({
                    type: 'material_entry',
                    data: {
                        localId,
                        ...materialData
                    }
                });
                
                toast.success('Material wird synchronisiert...');
            }

            navigate(createPageUrl('Capture'));
        } catch (error) {
            console.error('Error saving material:', error);
            toast.error('Fehler beim Speichern');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 pb-20">
            <HausmeisterHeader />

            <div className="p-4">
                <button 
                    onClick={() => navigate(createPageUrl('Capture'))}
                    className="flex items-center gap-2 text-gray-300 mb-4"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Zurück
                </button>

                <div className="bg-purple-600 p-4 rounded-lg mb-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-white mb-2">Material buchen</h1>
                            <p className="text-purple-100">Erfasse verwendete Materialien und Kosten</p>
                        </div>
                        {!isOnline && <Wifi className="w-5 h-5 text-white line-through" />}
                    </div>
                </div>

                <FeatureGate requiredTier="pro" featureName="Material-Erfassung">
                    <Card className="p-6">
                        <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Material Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Material *
                            </label>
                            <Input
                                type="text"
                                value={formData.material_name}
                                onChange={(e) => setFormData({ ...formData, material_name: e.target.value })}
                                placeholder="z.B. Zahnleisten, Farbe"
                                required
                            />
                        </div>

                        {/* Kategorie */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Kategorie
                            </label>
                            <select
                                value={formData.material_category}
                                onChange={(e) => setFormData({ ...formData, material_category: e.target.value })}
                                className="w-full p-2 border border-gray-300 rounded-md"
                            >
                                {categories.map(cat => (
                                    <option key={cat.value} value={cat.value}>
                                        {cat.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Menge und Einheit */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Menge *
                                </label>
                                <Input
                                    type="number"
                                    value={formData.quantity}
                                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                    placeholder="0"
                                    step="0.1"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Einheit
                                </label>
                                <select
                                    value={formData.unit}
                                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                >
                                    {units.map(u => (
                                        <option key={u.value} value={u.value}>
                                            {u.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Preis */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Preis pro Einheit (€)
                                </label>
                                <Input
                                    type="number"
                                    value={formData.unit_price}
                                    onChange={(e) => setFormData({ ...formData, unit_price: e.target.value })}
                                    placeholder="0,00"
                                    step="0.01"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Gesamtpreis
                                </label>
                                <div className="p-2 bg-gray-100 rounded-md text-gray-700">
                                    {formData.quantity && formData.unit_price
                                        ? (parseFloat(formData.quantity) * parseFloat(formData.unit_price)).toFixed(2)
                                        : '0,00'} €
                                </div>
                            </div>
                        </div>

                        {/* Lieferant */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Lieferant
                            </label>
                            <Input
                                type="text"
                                value={formData.supplier}
                                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                                placeholder="z.B. Baumarkt XY"
                            />
                        </div>

                        {/* Gebäude */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Gebäude (optional)
                            </label>
                            <Input
                                type="text"
                                value={formData.building_id}
                                onChange={(e) => setFormData({ ...formData, building_id: e.target.value })}
                                placeholder="Gebäude zuordnen"
                            />
                        </div>

                        {/* Notizen */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Notizen
                            </label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Besonderheiten, Bestellung, etc."
                                className="w-full p-2 border border-gray-300 rounded-md"
                                rows="3"
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={saving}
                            className="w-full h-12 bg-purple-600 hover:bg-purple-700"
                        >
                            {saving ? 'Wird gespeichert...' : 'Material erfassen'}
                        </Button>
                    </form>
                </Card>
                </FeatureGate>
            </div>

            <KIFloatingButton 
                context={{
                    page: 'capture_material',
                    org_id: selectedOrgId,
                    form_data: formData
                }}
            />

            <BottomNav />
        </div>
    );
}