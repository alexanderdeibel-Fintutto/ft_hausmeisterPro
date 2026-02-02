import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../components/services/supabase';
import useAuth from '../components/useAuth';
import { useOrg } from '../components/contexts/OrgContext';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import BottomNav from '../components/hausmeister/BottomNav';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { KIFloatingButton } from '../components/integrations/ki';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft } from 'lucide-react';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';

export default function CaptureOther() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { selectedOrgId } = useOrg();
    
    const [formData, setFormData] = useState({
        entry_type: 'incident',
        building_id: '',
        title: '',
        description: '',
        severity: 'normal'
    });
    const [saving, setSaving] = useState(false);

    const entryTypes = [
        { value: 'incident', label: 'Vorfall/Problem' },
        { value: 'request', label: 'Anfrage/Beschwerde' },
        { value: 'maintenance', label: 'Wartung durchgeführt' },
        { value: 'note', label: 'Notiz' }
    ];

    const severities = [
        { value: 'low', label: 'Gering' },
        { value: 'normal', label: 'Normal' },
        { value: 'high', label: 'Hoch' },
        { value: 'critical', label: 'Kritisch' }
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.title || !formData.description) {
            toast.error('Bitte Titel und Beschreibung angeben');
            return;
        }

        try {
            setSaving(true);

            const { error } = await supabase
                .from('misc_entries')
                .insert([{
                    org_id: selectedOrgId,
                    entry_type: formData.entry_type,
                    building_id: formData.building_id || null,
                    title: formData.title,
                    description: formData.description,
                    severity: formData.severity,
                    recorded_by: user?.email,
                    created_at: new Date().toISOString()
                }]);

            if (error) throw error;

            toast.success('Eintrag erfasst!');
            navigate(createPageUrl('Capture'));
        } catch (error) {
            console.error('Error saving entry:', error);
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

                <div className="bg-gray-700 p-4 rounded-lg mb-4">
                    <h1 className="text-2xl font-bold text-white mb-2">Sonstige Einträge</h1>
                    <p className="text-gray-300">Dokumentiere Vorfälle, Anfragen und Notizen</p>
                </div>

                <FeatureGate requiredTier="free" featureName="Sonstige Einträge">
                    <Card className="p-6">
                        <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Typ */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Art des Eintrags
                            </label>
                            <select
                                value={formData.entry_type}
                                onChange={(e) => setFormData({ ...formData, entry_type: e.target.value })}
                                className="w-full p-2 border border-gray-300 rounded-md"
                            >
                                {entryTypes.map(type => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Gebäude (optional) */}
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

                        {/* Titel */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Titel *
                            </label>
                            <Input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="Kurze Zusammenfassung"
                                required
                            />
                        </div>

                        {/* Schweregrad */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Schweregrad
                            </label>
                            <select
                                value={formData.severity}
                                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                                className="w-full p-2 border border-gray-300 rounded-md"
                            >
                                {severities.map(sev => (
                                    <option key={sev.value} value={sev.value}>
                                        {sev.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Beschreibung */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Detaillierte Beschreibung *
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Vollständige Details..."
                                className="w-full p-2 border border-gray-300 rounded-md"
                                rows="6"
                                required
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={saving}
                            className="w-full h-12 bg-gray-600 hover:bg-gray-700"
                        >
                            {saving ? 'Wird gespeichert...' : 'Eintrag erfassen'}
                        </Button>
                    </form>
                </Card>
                </FeatureGate>
            </div>

            <KIFloatingButton 
                context={{
                    page: 'capture_other',
                    org_id: selectedOrgId,
                    entry_type: formData.entry_type
                }}
            />

            <BottomNav />
        </div>
    );
}