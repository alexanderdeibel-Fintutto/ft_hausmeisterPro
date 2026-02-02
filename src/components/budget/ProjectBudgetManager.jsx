import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { DollarSign, TrendingUp, AlertTriangle, Plus, History, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import PhaseManager from './PhaseManager';
import BudgetApprovalManager from './BudgetApprovalManager';
import BudgetHistoryViewer from './BudgetHistoryViewer';

export default function ProjectBudgetManager({ projectId }) {
    const [isEditing, setIsEditing] = useState(false);
    const [budgetData, setBudgetData] = useState({
        total_budget: '',
        estimated_hours: '',
        budget_alert_threshold: 80
    });
    const queryClient = useQueryClient();

    const { data: project } = useQuery({
        queryKey: ['project', projectId],
        queryFn: async () => {
            const projects = await base44.entities.Project.filter({ id: projectId });
            return projects[0];
        },
        enabled: !!projectId
    });

    const { data: timeEntries = [] } = useQuery({
        queryKey: ['projectTimeEntries', projectId],
        queryFn: () => base44.entities.TimeEntry.filter({ project_id: projectId }, '-start_time', 1000),
        enabled: !!projectId
    });

    const { data: users = [] } = useQuery({
        queryKey: ['users'],
        queryFn: () => base44.entities.User.list()
    });

    const updateMutation = useMutation({
        mutationFn: (data) => base44.entities.Project.update(projectId, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['project', projectId]);
            toast.success('Budget aktualisiert');
            setIsEditing(false);
        }
    });

    useEffect(() => {
        if (project) {
            setBudgetData({
                total_budget: project.total_budget || '',
                estimated_hours: project.estimated_hours || '',
                budget_alert_threshold: project.budget_alert_threshold || 80
            });
        }
    }, [project]);

    // Budget-Überschreitungen prüfen und Benachrichtigungen senden
    useEffect(() => {
        const checkBudgetThresholds = async () => {
            if (!project?.total_budget || budgetUsedPercentage === 0) return;

            const thresholds = [80, 90, 100];
            for (const threshold of thresholds) {
                if (budgetUsedPercentage >= threshold && budgetUsedPercentage < threshold + 1) {
                    try {
                        await base44.functions.invoke('notifyBudgetStakeholders', {
                            projectId,
                            type: 'budget_threshold',
                            currentSpent: actualCost,
                            budget: project.total_budget,
                            percentage: threshold
                        });
                    } catch (error) {
                        console.error('Failed to notify stakeholders:', error);
                    }
                }
            }
        };

        checkBudgetThresholds();
    }, [budgetUsedPercentage]);

    const handleSave = async () => {
        const oldBudget = project?.total_budget || 0;
        const newBudget = parseFloat(budgetData.total_budget) || 0;

        await updateMutation.mutateAsync({
            total_budget: newBudget,
            estimated_hours: parseFloat(budgetData.estimated_hours) || null,
            budget_alert_threshold: parseFloat(budgetData.budget_alert_threshold)
        });

        // Budget-Historie erstellen
        if (oldBudget !== newBudget) {
            const user = await base44.auth.me();
            await base44.entities.BudgetHistory.create({
                project_id: projectId,
                change_type: oldBudget === 0 ? 'initial' : (newBudget > oldBudget ? 'increase' : 'decrease'),
                previous_amount: oldBudget,
                new_amount: newBudget,
                change_amount: newBudget - oldBudget,
                changed_by_email: user?.email,
                reason: 'Budget manuell angepasst'
            });
        }
    };

    const calculateActualCost = () => {
        return timeEntries.reduce((sum, entry) => {
            const user = users.find(u => u.email === entry.user_email);
            const rate = project?.hourly_rate || user?.hourly_rate || 50;
            return sum + ((entry.duration_minutes / 60) * rate);
        }, 0);
    };

    const actualHours = timeEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
    const actualCost = calculateActualCost();
    const budgetUsedPercentage = project?.total_budget ? (actualCost / project.total_budget) * 100 : 0;
    const hoursUsedPercentage = project?.estimated_hours ? (actualHours / project.estimated_hours) * 100 : 0;

    // Prognose
    const progress = project?.progress || 0;
    const forecastCost = progress > 0 ? (actualCost / progress) * 100 : actualCost;
    const forecastHours = progress > 0 ? (actualHours / progress) * 100 : actualHours;
    const forecastOverrun = project?.total_budget ? forecastCost - project.total_budget : 0;

    const getBudgetStatus = () => {
        if (budgetUsedPercentage >= 100) return { color: 'text-red-600', bg: 'bg-red-100', label: 'Überschritten' };
        if (budgetUsedPercentage >= (project?.budget_alert_threshold || 80)) return { color: 'text-orange-600', bg: 'bg-orange-100', label: 'Warnung' };
        return { color: 'text-green-600', bg: 'bg-green-100', label: 'Im Rahmen' };
    };

    const status = getBudgetStatus();

    if (!project) return null;

    return (
        <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-3">
                <TabsTrigger value="overview">
                    <DollarSign className="w-4 h-4 mr-2" />
                    Übersicht
                </TabsTrigger>
                <TabsTrigger value="approvals">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Freigaben
                </TabsTrigger>
                <TabsTrigger value="history">
                    <History className="w-4 h-4 mr-2" />
                    Verlauf
                </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
                <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <DollarSign className="w-5 h-5" />
                            Projektbudget
                        </CardTitle>
                        {!isEditing ? (
                            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                                Budget bearbeiten
                            </Button>
                        ) : (
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                                    Abbrechen
                                </Button>
                                <Button size="sm" onClick={handleSave}>
                                    Speichern
                                </Button>
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    {isEditing ? (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <Label>Gesamtbudget (€)</Label>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        value={budgetData.total_budget}
                                        onChange={(e) => setBudgetData({...budgetData, total_budget: e.target.value})}
                                        placeholder="z.B. 50000"
                                    />
                                </div>
                                <div>
                                    <Label>Geschätzte Stunden</Label>
                                    <Input
                                        type="number"
                                        step="0.5"
                                        value={budgetData.estimated_hours}
                                        onChange={(e) => setBudgetData({...budgetData, estimated_hours: e.target.value})}
                                        placeholder="z.B. 500"
                                    />
                                </div>
                                <div>
                                    <Label>Warnschwelle (%)</Label>
                                    <Input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={budgetData.budget_alert_threshold}
                                        onChange={(e) => setBudgetData({...budgetData, budget_alert_threshold: e.target.value})}
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="p-4 border rounded-lg">
                                    <p className="text-sm text-gray-600 mb-1">Gesamtbudget</p>
                                    <p className="text-2xl font-bold text-blue-600">
                                        {project.total_budget ? `${project.total_budget.toFixed(0)} €` : 'Nicht festgelegt'}
                                    </p>
                                </div>
                                <div className="p-4 border rounded-lg">
                                    <p className="text-sm text-gray-600 mb-1">Tatsächliche Kosten</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {actualCost.toFixed(0)} €
                                    </p>
                                </div>
                                <div className="p-4 border rounded-lg">
                                    <p className="text-sm text-gray-600 mb-1">Verbleibend</p>
                                    <p className={`text-2xl font-bold ${project.total_budget && (project.total_budget - actualCost) < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                        {project.total_budget ? `${(project.total_budget - actualCost).toFixed(0)} €` : '-'}
                                    </p>
                                </div>
                                <div className="p-4 border rounded-lg">
                                    <p className="text-sm text-gray-600 mb-1">Status</p>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${status.bg} ${status.color}`}>
                                        {status.label}
                                    </span>
                                </div>
                            </div>

                            {project.total_budget && (
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-medium">Budgetverbrauch</span>
                                        <span className={`text-sm font-bold ${status.color}`}>
                                            {budgetUsedPercentage.toFixed(1)}%
                                        </span>
                                    </div>
                                    <Progress value={Math.min(budgetUsedPercentage, 100)} className="h-3" />
                                </div>
                            )}

                            {project.estimated_hours && (
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-medium">Zeitverbrauch ({actualHours.toFixed(1)} / {project.estimated_hours} h)</span>
                                        <span className="text-sm font-bold text-gray-900">
                                            {hoursUsedPercentage.toFixed(1)}%
                                        </span>
                                    </div>
                                    <Progress value={Math.min(hoursUsedPercentage, 100)} className="h-3" />
                                </div>
                            )}

                            {progress > 0 && project.total_budget && (
                                <div className="p-4 bg-blue-50 rounded-lg">
                                    <div className="flex items-start gap-3">
                                        <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-blue-900 mb-2">Prognose bei {progress}% Fortschritt</h4>
                                            <div className="grid grid-cols-2 gap-3 text-sm">
                                                <div>
                                                    <p className="text-blue-700">Geschätzte Endkosten</p>
                                                    <p className="font-bold text-blue-900">{forecastCost.toFixed(0)} €</p>
                                                </div>
                                                <div>
                                                    <p className="text-blue-700">Geschätzte Gesamtstunden</p>
                                                    <p className="font-bold text-blue-900">{forecastHours.toFixed(0)} h</p>
                                                </div>
                                                <div>
                                                    <p className="text-blue-700">Budgetabweichung</p>
                                                    <p className={`font-bold ${forecastOverrun > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                                        {forecastOverrun > 0 ? '+' : ''}{forecastOverrun.toFixed(0)} €
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-blue-700">Abweichung in %</p>
                                                    <p className={`font-bold ${forecastOverrun > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                                        {forecastOverrun > 0 ? '+' : ''}{((forecastOverrun / project.total_budget) * 100).toFixed(1)}%
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {budgetUsedPercentage >= (project.budget_alert_threshold || 80) && (
                                <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                                    <div className="flex items-start gap-3">
                                        <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
                                        <div>
                                            <h4 className="font-semibold text-orange-900 mb-1">Budget-Warnung</h4>
                                            <p className="text-sm text-orange-800">
                                                Das Projekt hat {budgetUsedPercentage.toFixed(1)}% des Budgets verbraucht. 
                                                {forecastOverrun > 0 && ` Prognose deutet auf Überschreitung von ${forecastOverrun.toFixed(0)} € hin.`}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>

                <PhaseManager projectId={projectId} project={project} />
            </TabsContent>

            <TabsContent value="approvals">
                <BudgetApprovalManager projectId={projectId} />
            </TabsContent>

            <TabsContent value="history">
                <BudgetHistoryViewer projectId={projectId} />
            </TabsContent>
        </Tabs>
    );
}