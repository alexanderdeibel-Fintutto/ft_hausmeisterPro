import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../components/services/supabase';
import { useOrg } from '../components/contexts/OrgContext';
import useAuth from '../components/useAuth';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import BottomNav from '../components/hausmeister/BottomNav';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { KIFloatingButton } from '../components/integrations/ki';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import TaskAssignmentDialog from '../components/tasks/TaskAssignmentDialog';
import { createPageUrl } from '../utils';
import AssetSelector from '../components/assets/AssetSelector';

export default function NewTask() {
    const { user } = useAuth();
    const { selectedOrgId } = useOrg();
    const navigate = useNavigate();
    
    const [buildings, setBuildings] = useState([]);
    const [units, setUnits] = useState([]);
    const [saving, setSaving] = useState(false);
    
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        building_id: '',
        unit_id: '',
        priority: 'normal',
        due_date: '',
        task_type: 'self',
        assets: [],
        assigned_to: ''
    });
    const [showAssignment, setShowAssignment] = useState(false);

    useEffect(() => {
        if (selectedOrgId) {
            loadBuildings();
        }
    }, [selectedOrgId]);

    useEffect(() => {
        if (formData.building_id) {
            loadUnits(formData.building_id);
        } else {
            setUnits([]);
        }
    }, [formData.building_id]);

    const loadBuildings = async () => {
        const { data } = await supabase
            .from('buildings')
            .select('id, name, street, house_number, city')
            .eq('org_id', selectedOrgId)
            .eq('status', 'active')
            .order('name');
        
        setBuildings(data || []);
    };

    const loadUnits = async (buildingId) => {
        const { data } = await supabase
            .from('units')
            .select('id, name, floor')
            .eq('building_id', buildingId)
            .eq('status', 'active')
            .order('name');
        
        setUnits(data || []);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            setSaving(true);

            const { data: profile } = await supabase
                .from('user_profiles')
                .select('id')
                .eq('email', user.email)
                .single();

            if (!profile) return;

            const taskData = {
                org_id: selectedOrgId,
                title: formData.title,
                description: formData.description,
                building_id: formData.building_id || null,
                unit_id: formData.unit_id || null,
                priority: formData.priority,
                due_date: formData.due_date || null,
                status: 'offen',
                assigned_to: formData.assigned_to || profile.id,
                assigned_by: profile.id,
                assigned_at: new Date().toISOString(),
                created_by: profile.id
            };

            const { data: task, error: insertError } = await supabase
                .from('maintenance_tasks')
                .insert([taskData])
                .select()
                .single();

            if (insertError) throw insertError;

            // Benachrichtigung wenn an jemand anderen zugewiesen
            if (formData.assigned_to && formData.assigned_to !== profile.id) {
                await supabase
                    .from('notification_logs')
                    .insert({
                        org_id: selectedOrgId,
                        user_id: formData.assigned_to,
                        notification_type: 'task_assigned',
                        title: 'Neue Aufgabe zugewiesen',
                        message: `"${formData.title}" wurde dir zugewiesen`,
                        related_entity_type: 'Task',
                        related_entity_id: task.id,
                        sent_via: 'in_app',
                        delivery_status: 'sent'
                    });
            }

            toast.success('Aufgabe erstellt!');
            navigate(createPageUrl('Tasks'));
        } catch (error) {
            console.error('Error creating task:', error);
            toast.error('Fehler beim Erstellen der Aufgabe');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <HausmeisterHeader />

            <div className="p-4">
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-600 mb-4"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Zurück
                </button>

                <h1 className="text-2xl font-bold text-gray-900 mb-6">Neue Aufgabe</h1>

                <FeatureGate requiredTier="starter" featureName="Aufgabenerstellung">
                <form onSubmit={handleSubmit}>
                    <Card className="p-6 mb-4">
                        <div className="space-y-4">
                            <div>
                                <Label>Titel *</Label>
                                <Input
                                    value={formData.title}
                                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                                    placeholder="z.B. Heizung prüfen"
                                    required
                                />
                            </div>

                            <div>
                                <Label>Beschreibung</Label>
                                <Textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    placeholder="Details zur Aufgabe..."
                                    rows={4}
                                />
                            </div>

                            <div>
                                <Label>Objekt</Label>
                                <Select 
                                    value={formData.building_id} 
                                    onValueChange={(value) => setFormData({...formData, building_id: value, unit_id: ''})}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Objekt wählen" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {buildings.map(building => (
                                            <SelectItem key={building.id} value={building.id}>
                                                {building.name || `${building.street} ${building.house_number}`}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {formData.building_id && units.length > 0 && (
                                <div>
                                    <Label>Einheit (optional)</Label>
                                    <Select 
                                        value={formData.unit_id} 
                                        onValueChange={(value) => setFormData({...formData, unit_id: value})}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Einheit wählen" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {units.map(unit => (
                                                <SelectItem key={unit.id} value={unit.id}>
                                                    {unit.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}

                            <div>
                                <Label>Priorität</Label>
                                <Select 
                                    value={formData.priority} 
                                    onValueChange={(value) => setFormData({...formData, priority: value})}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="normal">Normal</SelectItem>
                                        <SelectItem value="dringend">Dringend</SelectItem>
                                        <SelectItem value="notfall">Notfall</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label>Fällig am</Label>
                                <Input
                                    type="date"
                                    value={formData.due_date}
                                    onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                                />
                            </div>

                            <div>
                                <Label>Benötigte Assets</Label>
                                <AssetSelector
                                    selectedAssets={formData.assets}
                                    onSelect={(assets) => setFormData({...formData, assets})}
                                />
                            </div>

                            <div className="border-t pt-4 mt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAssignment(!showAssignment)}
                                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    {showAssignment ? '▼ ' : '▶ '} Aufgabe zuweisen (Optional)
                                </button>
                                {showAssignment && (
                                    <div className="mt-4">
                                        <TaskAssignmentDialog
                                            taskId="new"
                                            currentAssignee={formData.assigned_to}
                                            orgId={selectedOrgId}
                                            onAssignmentChange={(userId) => setFormData({...formData, assigned_to: userId})}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </Card>

                    <Button 
                        type="submit" 
                        disabled={saving || !formData.title}
                        className="w-full h-12 bg-emerald-600 hover:bg-emerald-700"
                    >
                        {saving ? 'Wird erstellt...' : 'Aufgabe erstellen'}
                    </Button>
                </form>
                </FeatureGate>
            </div>

            <KIFloatingButton 
                context={{
                    page: 'new_task',
                    org_id: selectedOrgId,
                    form_data: formData
                }}
            />

            <BottomNav />
        </div>
    );
}