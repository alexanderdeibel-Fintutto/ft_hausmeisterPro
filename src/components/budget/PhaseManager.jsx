import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, Layers } from 'lucide-react';
import { toast } from 'sonner';

export default function PhaseManager({ projectId, project }) {
    const [showForm, setShowForm] = useState(false);
    const [editingPhase, setEditingPhase] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        start_date: '',
        end_date: '',
        budget: '',
        estimated_hours: '',
        status: 'not_started',
        order: 0
    });
    const queryClient = useQueryClient();

    const { data: phases = [] } = useQuery({
        queryKey: ['projectPhases', projectId],
        queryFn: () => base44.entities.ProjectPhase.filter({ project_id: projectId }, 'order'),
        enabled: !!projectId
    });

    const { data: timeEntries = [] } = useQuery({
        queryKey: ['projectTimeEntries', projectId],
        queryFn: () => base44.entities.TimeEntry.filter({ project_id: projectId }, '-start_time', 1000),
        enabled: !!projectId
    });

    const { data: tasks = [] } = useQuery({
        queryKey: ['projectTasks', projectId],
        queryFn: () => base44.entities.Task.filter({ project_id: projectId }),
        enabled: !!projectId
    });

    const { data: users = [] } = useQuery({
        queryKey: ['users'],
        queryFn: () => base44.entities.User.list()
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.ProjectPhase.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['projectPhases']);
            toast.success('Phase erstellt');
            resetForm();
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.ProjectPhase.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['projectPhases']);
            toast.success('Phase aktualisiert');
            resetForm();
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.ProjectPhase.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['projectPhases']);
            toast.success('Phase gelöscht');
        }
    });

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            start_date: '',
            end_date: '',
            budget: '',
            estimated_hours: '',
            status: 'not_started',
            order: phases.length
        });
        setShowForm(false);
        setEditingPhase(null);
    };

    const handleEdit = (phase) => {
        setEditingPhase(phase);
        setFormData({
            name: phase.name,
            description: phase.description || '',
            start_date: phase.start_date,
            end_date: phase.end_date,
            budget: phase.budget || '',
            estimated_hours: phase.estimated_hours || '',
            status: phase.status,
            order: phase.order
        });
        setShowForm(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = {
            ...formData,
            project_id: projectId,
            budget: parseFloat(formData.budget) || null,
            estimated_hours: parseFloat(formData.estimated_hours) || null
        };

        if (editingPhase) {
            updateMutation.mutate({ id: editingPhase.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const calculatePhaseCost = (phase) => {
        const phaseEntries = timeEntries.filter(e => {
            const entryDate = new Date(e.start_time).toISOString().split('T')[0];
            return entryDate >= phase.start_date && entryDate <= phase.end_date;
        });

        return phaseEntries.reduce((sum, entry) => {
            const user = users.find(u => u.email === entry.user_email);
            const rate = project?.hourly_rate || user?.hourly_rate || 50;
            return sum + ((entry.duration_minutes / 60) * rate);
        }, 0);
    };

    const calculatePhaseHours = (phase) => {
        const phaseEntries = timeEntries.filter(e => {
            const entryDate = new Date(e.start_time).toISOString().split('T')[0];
            return entryDate >= phase.start_date && entryDate <= phase.end_date;
        });
        return phaseEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
    };

    const totalPhaseBudget = phases.reduce((sum, p) => sum + (p.budget || 0), 0);

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Layers className="w-5 h-5" />
                        Projektphasen
                    </CardTitle>
                    <Button variant="outline" size="sm" onClick={() => setShowForm(!showForm)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Phase hinzufügen
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {showForm && (
                    <form onSubmit={handleSubmit} className="p-4 border rounded-lg space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Name *</Label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    placeholder="z.B. Konzeptphase"
                                    required
                                />
                            </div>
                            <div>
                                <Label>Status</Label>
                                <Select value={formData.status} onValueChange={(v) => setFormData({...formData, status: v})}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="not_started">Nicht gestartet</SelectItem>
                                        <SelectItem value="in_progress">In Bearbeitung</SelectItem>
                                        <SelectItem value="completed">Abgeschlossen</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div>
                            <Label>Beschreibung</Label>
                            <Textarea
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                                placeholder="Beschreibung der Phase..."
                                rows={2}
                            />
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <Label>Startdatum *</Label>
                                <Input
                                    type="date"
                                    value={formData.start_date}
                                    onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                                    required
                                />
                            </div>
                            <div>
                                <Label>Enddatum *</Label>
                                <Input
                                    type="date"
                                    value={formData.end_date}
                                    onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                                    required
                                />
                            </div>
                            <div>
                                <Label>Budget (€)</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={formData.budget}
                                    onChange={(e) => setFormData({...formData, budget: e.target.value})}
                                    placeholder="5000"
                                />
                            </div>
                            <div>
                                <Label>Geschätzte Stunden</Label>
                                <Input
                                    type="number"
                                    step="0.5"
                                    value={formData.estimated_hours}
                                    onChange={(e) => setFormData({...formData, estimated_hours: e.target.value})}
                                    placeholder="50"
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 justify-end">
                            <Button type="button" variant="outline" onClick={resetForm}>
                                Abbrechen
                            </Button>
                            <Button type="submit">
                                {editingPhase ? 'Aktualisieren' : 'Erstellen'}
                            </Button>
                        </div>
                    </form>
                )}

                {phases.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">Noch keine Phasen definiert</p>
                ) : (
                    <>
                        {totalPhaseBudget > 0 && project?.total_budget && (
                            <div className="p-3 bg-blue-50 rounded-lg text-sm">
                                <p className="text-blue-900">
                                    Summe Phasen-Budgets: <span className="font-bold">{totalPhaseBudget.toFixed(0)} €</span>
                                    {totalPhaseBudget > project.total_budget && (
                                        <span className="text-red-600 ml-2">
                                            (Überschreitet Gesamtbudget um {(totalPhaseBudget - project.total_budget).toFixed(0)} €)
                                        </span>
                                    )}
                                </p>
                            </div>
                        )}

                        <div className="space-y-3">
                            {phases.map(phase => {
                                const actualCost = calculatePhaseCost(phase);
                                const actualHours = calculatePhaseHours(phase);
                                const budgetUsed = phase.budget ? (actualCost / phase.budget) * 100 : 0;
                                const hoursUsed = phase.estimated_hours ? (actualHours / phase.estimated_hours) * 100 : 0;

                                const statusColors = {
                                    not_started: 'bg-gray-100 text-gray-800',
                                    in_progress: 'bg-blue-100 text-blue-800',
                                    completed: 'bg-green-100 text-green-800'
                                };

                                const statusLabels = {
                                    not_started: 'Nicht gestartet',
                                    in_progress: 'In Bearbeitung',
                                    completed: 'Abgeschlossen'
                                };

                                return (
                                    <div key={phase.id} className="p-4 border rounded-lg">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h4 className="font-semibold">{phase.name}</h4>
                                                    <span className={`text-xs px-2 py-0.5 rounded ${statusColors[phase.status]}`}>
                                                        {statusLabels[phase.status]}
                                                    </span>
                                                </div>
                                                {phase.description && (
                                                    <p className="text-sm text-gray-600 mb-2">{phase.description}</p>
                                                )}
                                                <p className="text-xs text-gray-500">
                                                    {new Date(phase.start_date).toLocaleDateString('de-DE')} - {new Date(phase.end_date).toLocaleDateString('de-DE')}
                                                </p>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => handleEdit(phase)}>
                                                    <Pencil className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => {
                                                        if (confirm('Phase wirklich löschen?')) {
                                                            deleteMutation.mutate(phase.id);
                                                        }
                                                    }}
                                                >
                                                    <Trash2 className="w-4 h-4 text-red-500" />
                                                </Button>
                                            </div>
                                        </div>

                                        {phase.budget && (
                                            <div className="space-y-2 mt-3">
                                                <div className="grid grid-cols-3 gap-2 text-sm">
                                                    <div>
                                                        <p className="text-gray-600">Budget</p>
                                                        <p className="font-semibold">{phase.budget.toFixed(0)} €</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-gray-600">Kosten</p>
                                                        <p className="font-semibold">{actualCost.toFixed(0)} €</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-gray-600">Verbleibend</p>
                                                        <p className={`font-semibold ${(phase.budget - actualCost) < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                                            {(phase.budget - actualCost).toFixed(0)} €
                                                        </p>
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-xs text-gray-600">Budgetverbrauch</span>
                                                        <span className={`text-xs font-bold ${budgetUsed >= 100 ? 'text-red-600' : budgetUsed >= 80 ? 'text-orange-600' : 'text-green-600'}`}>
                                                            {budgetUsed.toFixed(1)}%
                                                        </span>
                                                    </div>
                                                    <Progress value={Math.min(budgetUsed, 100)} className="h-2" />
                                                </div>
                                            </div>
                                        )}

                                        {phase.estimated_hours && (
                                            <div className="mt-2">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-xs text-gray-600">
                                                        Stunden ({actualHours.toFixed(1)} / {phase.estimated_hours} h)
                                                    </span>
                                                    <span className="text-xs font-bold text-gray-900">
                                                        {hoursUsed.toFixed(1)}%
                                                    </span>
                                                </div>
                                                <Progress value={Math.min(hoursUsed, 100)} className="h-2" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}