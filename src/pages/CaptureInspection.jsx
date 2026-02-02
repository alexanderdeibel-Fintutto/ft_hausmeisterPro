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
import { ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';

export default function CaptureInspection() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { selectedOrgId } = useOrg();
    
    const [formData, setFormData] = useState({
        building_id: '',
        inspection_type: 'routine',
        area_inspected: '',
        condition: 'good',
        issues_found: [],
        issue_input: '',
        priority: 'normal',
        recommended_action: '',
        notes: ''
    });
    const [saving, setSaving] = useState(false);

    const inspectionTypes = [
        { value: 'routine', label: 'Routine-Kontrolle' },
        { value: 'safety', label: 'Sicherheitsprüfung' },
        { value: 'damage_report', label: 'Schadensaufnahme' },
        { value: 'maintenance_check', label: 'Wartungsprüfung' }
    ];

    const conditions = [
        { value: 'excellent', label: 'Ausgezeichnet' },
        { value: 'good', label: 'Gut' },
        { value: 'fair', label: 'Befriedigend' },
        { value: 'poor', label: 'Mangelhaft' }
    ];

    const addIssue = () => {
        if (formData.issue_input.trim()) {
            setFormData({
                ...formData,
                issues_found: [...formData.issues_found, formData.issue_input],
                issue_input: ''
            });
        }
    };

    const removeIssue = (index) => {
        setFormData({
            ...formData,
            issues_found: formData.issues_found.filter((_, i) => i !== index)
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.building_id || !formData.area_inspected) {
            toast.error('Bitte Gebäude und Bereich angeben');
            return;
        }

        try {
            setSaving(true);

            const { error } = await supabase
                .from('inspections')
                .insert([{
                    org_id: selectedOrgId,
                    building_id: formData.building_id,
                    inspection_type: formData.inspection_type,
                    area_inspected: formData.area_inspected,
                    condition: formData.condition,
                    issues_found: formData.issues_found,
                    priority: formData.priority,
                    recommended_action: formData.recommended_action,
                    notes: formData.notes,
                    inspector_email: user?.email,
                    inspection_date: new Date().toISOString()
                }]);

            if (error) throw error;

            toast.success('Inspektion erfasst!');
            navigate(createPageUrl('Capture'));
        } catch (error) {
            console.error('Error saving inspection:', error);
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
                    <h1 className="text-2xl font-bold text-white mb-2">Inspektion</h1>
                    <p className="text-purple-100">Dokumentiere Kontrollen und Zustandsprüfungen</p>
                </div>

                <FeatureGate requiredTier="pro" featureName="Inspektions-Erfassung">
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

                        {/* Inspektionstyp */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Art der Inspektion
                            </label>
                            <select
                                value={formData.inspection_type}
                                onChange={(e) => setFormData({ ...formData, inspection_type: e.target.value })}
                                className="w-full p-2 border border-gray-300 rounded-md"
                            >
                                {inspectionTypes.map(type => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Bereich */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Inspizierter Bereich *
                            </label>
                            <Input
                                type="text"
                                value={formData.area_inspected}
                                onChange={(e) => setFormData({ ...formData, area_inspected: e.target.value })}
                                placeholder="z.B. Dach, Keller, Fassade"
                                required
                            />
                        </div>

                        {/* Zustand */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Zustand
                            </label>
                            <select
                                value={formData.condition}
                                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                                className="w-full p-2 border border-gray-300 rounded-md"
                            >
                                {conditions.map(cond => (
                                    <option key={cond.value} value={cond.value}>
                                        {cond.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Mängel */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Festgestellte Mängel
                            </label>
                            <div className="flex gap-2 mb-2">
                                <Input
                                    type="text"
                                    value={formData.issue_input}
                                    onChange={(e) => setFormData({ ...formData, issue_input: e.target.value })}
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addIssue())}
                                    placeholder="Mangel eingeben..."
                                />
                                <Button
                                    type="button"
                                    onClick={addIssue}
                                    className="bg-purple-600 hover:bg-purple-700"
                                >
                                    +
                                </Button>
                            </div>
                            <div className="space-y-2">
                                {formData.issues_found.map((issue, idx) => (
                                    <div key={idx} className="flex items-center justify-between bg-gray-100 p-2 rounded">
                                        <span className="text-sm text-gray-700">{issue}</span>
                                        <button
                                            type="button"
                                            onClick={() => removeIssue(idx)}
                                            className="text-red-600 hover:text-red-700"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Priorität */}
                        {formData.issues_found.length > 0 && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Priorität der Behebung
                                </label>
                                <select
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                    className="w-full p-2 border border-gray-300 rounded-md"
                                >
                                    <option value="low">Niedrig</option>
                                    <option value="normal">Mittel</option>
                                    <option value="high">Hoch</option>
                                    <option value="urgent">Dringend</option>
                                </select>
                            </div>
                        )}

                        {/* Empfohlene Maßnahme */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Empfohlene Maßnahme
                            </label>
                            <textarea
                                value={formData.recommended_action}
                                onChange={(e) => setFormData({ ...formData, recommended_action: e.target.value })}
                                placeholder="Welche Reparatur/Wartung wird empfohlen?"
                                className="w-full p-2 border border-gray-300 rounded-md"
                                rows="3"
                            />
                        </div>

                        {/* Notizen */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Zusätzliche Notizen
                            </label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Weitere Beobachtungen..."
                                className="w-full p-2 border border-gray-300 rounded-md"
                                rows="3"
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={saving}
                            className="w-full h-12 bg-purple-600 hover:bg-purple-700"
                        >
                            {saving ? 'Wird gespeichert...' : 'Inspektion erfassen'}
                        </Button>
                    </form>
                </Card>
                </FeatureGate>
            </div>

            <KIFloatingButton 
                context={{
                    page: 'capture_inspection',
                    org_id: selectedOrgId,
                    form_data: formData,
                    issues_found: formData.issues_found.length
                }}
            />

            <BottomNav />
        </div>
    );
}