import React from 'react';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import ProjectBudgetManager from '../components/budget/ProjectBudgetManager';
import BudgetAlerts from '../components/budget/BudgetAlerts';
import { DollarSign } from 'lucide-react';

export default function ProjectBudget() {
    const [selectedProject, setSelectedProject] = React.useState('');

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    return (
        <AuthGuard>
            <FeatureGate requiredTier="pro" featureName="Projektbudget">
                <div className="min-h-screen bg-gray-50 p-6">
                    <div className="max-w-7xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                            <DollarSign className="w-8 h-8 text-green-600" />
                            Projektbudget & Prognosen
                        </h1>
                        <p className="text-gray-600">
                            Budgets verwalten, Kosten verfolgen und Prognosen erstellen
                        </p>
                    </div>

                    <div className="mb-6">
                        <Label>Projekt auswählen</Label>
                        <Select value={selectedProject} onValueChange={setSelectedProject}>
                            <SelectTrigger className="max-w-md">
                                <SelectValue placeholder="Projekt wählen..." />
                            </SelectTrigger>
                            <SelectContent>
                                {projects.map(p => (
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {selectedProject ? (
                        <div className="space-y-6">
                            <BudgetAlerts projectId={selectedProject} />
                            <ProjectBudgetManager projectId={selectedProject} />
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            Bitte wählen Sie ein Projekt aus
                        </div>
                    )}
                    </div>
                </div>
            </FeatureGate>
        </AuthGuard>
    );
}