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
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, MapPin, Cloud, Droplets, Wifi } from 'lucide-react';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';

export default function CaptureWinter() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { selectedOrgId } = useOrg();
    const { isOnline, storage } = useOfflineStorage();
    
    const [formData, setFormData] = useState({
        building_id: '',
        location: '',
        work_type: 'snow_removal',
        area_size: '',
        start_time: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
        end_time: '',
        weather_conditions: 'snowing',
        temperature: '',
        salt_used_kg: '',
        notes: ''
    });
    const [saving, setSaving] = useState(false);

    const workTypes = [
        { value: 'snow_removal', label: 'Schneeräumung' },
        { value: 'ice_removal', label: 'Eisbekämpfung' },
        { value: 'salting', label: 'Streudienst' },
        { value: 'inspection', label: 'Kontrolle' }
    ];

    const weatherOptions = [
        { value: 'clear', label: 'Klar' },
        { value: 'snowing', label: 'Schneefall' },
        { value: 'rain', label: 'Regen' },
        { value: 'icy', label: 'Eisig' }
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.building_id || !formData.area_size) {
            toast.error('Bitte alle erforderlichen Felder ausfüllen');
            return;
        }

        try {
            setSaving(true);

            const winterData = {
                org_id: selectedOrgId,
                building_id: formData.building_id,
                location: formData.location,
                work_type: formData.work_type,
                area_size_sqm: parseFloat(formData.area_size),
                start_time: formData.start_time,
                end_time: formData.end_time,
                weather_conditions: formData.weather_conditions,
                temperature: formData.temperature ? parseFloat(formData.temperature) : null,
                salt_used_kg: formData.salt_used_kg ? parseFloat(formData.salt_used_kg) : null,
                notes: formData.notes,
                recorded_by: user?.email,
                created_at: new Date().toISOString()
            };

            if (isOnline) {
                const { error } = await supabase
                    .from('winter_service_entries')
                    .insert([winterData]);

                if (error) throw error;
                toast.success('Winterdienst erfasst!');
            } else {
                // Offline: Lokale Speicherung + Queue
                const localId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                const offlineEntry = { id: localId, ...winterData };
                
                await storage.put('winter_logs', offlineEntry);
                
                await syncQueue.addToQueue({
                    type: 'winter_log',
                    data: {
                        localId,
                        ...winterData
                    }
                });
                
                toast.success('Winterdienst wird synchronisiert...');
            }

            navigate(createPageUrl('Capture'));
        } catch (error) {
            console.error('Error saving winter service:', error);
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

                <div className="bg-blue-600 p-4 rounded-lg mb-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-white mb-2">Winterdienst</h1>
                            <p className="text-blue-100">Dokumentiere Schneeräumung und Streudienste</p>
                        </div>
                        {!isOnline && <Wifi className="w-5 h-5 text-white line-through" />}
                    </div>
                </div>

                <FeatureGate requiredTier="pro" featureName="Winterdienst-Erfassung">
                    <Card className="p-6">
                        <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Gebäude */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Gebäude *
                            </label>
                            <Input
                                type="text"
                                value={formData.building_id}
                                onChange={(e) => setFormData({ ...formData, building_id: e.target.value })}
                                placeholder="Gebäude auswählen"
                                required
                            />
                        </div>

                        {/* Ort */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Bereich/Ort
                            </label>
                            <Input
                                type="text"
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                placeholder="z.B. Einfahrt, Parkplatz"
                            />
                        </div>

                        {/* Arbeitstyp */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Arbeitsart *
                            </label>
                            <select
                                value={formData.work_type}
                                onChange={(e) => setFormData({ ...formData, work_type: e.target.value })}
                                className="w-full p-2 border border-gray-300 rounded-md"
                            >
                                {workTypes.map(type => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Fläche */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Fläche (m²) *
                            </label>
                            <Input
                                type="number"
                                value={formData.area_size}
                                onChange={(e) => setFormData({ ...formData, area_size: e.target.value })}
                                placeholder="0"
                                step="0.1"
                                required
                            />
                        </div>

                        {/* Zeiten */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Start
                                </label>
                                <Input
                                    type="time"
                                    value={formData.start_time}
                                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Ende
                                </label>
                                <Input
                                    type="time"
                                    value={formData.end_time}
                                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* Wetter */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Wetter
                                </label>
                                <select
                                    value={formData.weather_conditions}
                                    onChange={(e) => setFormData({ ...formData, weather_conditions: e.target.value })}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                >
                                    {weatherOptions.map(opt => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Temperatur (°C)
                                </label>
                                <Input
                                    type="number"
                                    value={formData.temperature}
                                    onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                                    placeholder="-5"
                                    step="0.1"
                                />
                            </div>
                        </div>

                        {/* Salz */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Salz verbraucht (kg)
                            </label>
                            <Input
                                type="number"
                                value={formData.salt_used_kg}
                                onChange={(e) => setFormData({ ...formData, salt_used_kg: e.target.value })}
                                placeholder="0"
                                step="0.1"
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
                                placeholder="Besonderheiten, Schäden, etc."
                                className="w-full p-2 border border-gray-300 rounded-md"
                                rows="4"
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={saving}
                            className="w-full h-12 bg-blue-600 hover:bg-blue-700"
                        >
                            {saving ? 'Wird gespeichert...' : 'Erfassen'}
                        </Button>
                    </form>
                </Card>
                </FeatureGate>
            </div>

            <KIFloatingButton 
                context={{
                    page: 'capture_winter',
                    org_id: selectedOrgId,
                    form_data: formData
                }}
            />

            <BottomNav />
        </div>
    );
}