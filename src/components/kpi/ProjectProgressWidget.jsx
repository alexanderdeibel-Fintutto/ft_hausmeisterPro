import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BarChart3, TrendingUp, AlertTriangle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function ProjectProgressWidget({ config }) {
    const { data: projects = [] } = useQuery({
        queryKey: ['projects', config?.team_id],
        queryFn: async () => {
            const filter = config?.team_id ? { team_id: config.team_id } : {};
            return await base44.entities.Project.filter(filter, '-created_date', 100);
        }
    });

    const { data: allTasks = [] } = useQuery({
        queryKey: ['allTasks', config?.team_id],
        queryFn: async () => {
            const filter = config?.team_id ? { team_id: config.team_id } : {};
            return await base44.entities.Task.filter(filter, '-created_date', 1000);
        }
    });

    const { data: allTimeEntries = [] } = useQuery({
        queryKey: ['allTimeEntries', config?.team_id],
        queryFn: async () => {
            const filter = {};
            if (config?.team_id) filter.team_id = config.team_id;
            return await base44.entities.TimeEntry.filter(filter, '-start_time', 2000);
        }
    });

    const activeProjects = projects.filter(p => p.status === 'active');
    const completedProjects = projects.filter(p => p.status === 'completed');

    const calculateProjectStats = (project) => {
        const projectTasks = allTasks.filter(t => t.project_id === project.id);
        const completedTasks = projectTasks.filter(t => t.status === 'done').length;
        const totalTasks = projectTasks.length;
        const taskProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        const projectTime = allTimeEntries.filter(e => e.project_id === project.id);
        const trackedMinutes = projectTime.reduce((sum, e) => sum + (e.duration_minutes || 0), 0);
        const trackedHours = trackedMinutes / 60;
        const estimatedHours = projectTasks.reduce((sum, t) => sum + (t.estimated_hours || 0), 0);
        const timeProgress = estimatedHours > 0 ? Math.round((trackedHours / estimatedHours) * 100) : 0;

        return { taskProgress, timeProgress, isOverBudget: timeProgress > 100 };
    };

    const avgProgress = activeProjects.length > 0
        ? Math.round(activeProjects.reduce((sum, p) => sum + (p.progress || 0), 0) / activeProjects.length)
        : 0;

    const projectsAtRisk = activeProjects.filter(p => {
        const stats = calculateProjectStats(p);
        return stats.isOverBudget || stats.taskProgress < 50;
    }).length;

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <BarChart3 className="w-5 h-5 text-green-600" />
                    Projektfortschritt
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-blue-900">{activeProjects.length}</div>
                        <div className="text-xs text-blue-600">Aktive Projekte</div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-green-900">{completedProjects.length}</div>
                        <div className="text-xs text-green-600">Abgeschlossen</div>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4" />
                            Durchschnittlicher Fortschritt
                        </span>
                        <span className="font-bold text-gray-900">{avgProgress}%</span>
                    </div>
                    <Progress value={avgProgress} />
                </div>

                {projectsAtRisk > 0 && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg">
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                        <div>
                            <div className="text-sm font-semibold text-red-900">
                                {projectsAtRisk} Projekt{projectsAtRisk !== 1 ? 'e' : ''} gefährdet
                            </div>
                            <div className="text-xs text-red-600">
                                Zeitbudget überschritten oder geringer Fortschritt
                            </div>
                        </div>
                    </div>
                )}

                <div className="pt-3 border-t space-y-2 max-h-48 overflow-y-auto">
                    {activeProjects.slice(0, 5).map(project => {
                        const stats = calculateProjectStats(project);
                        return (
                            <div key={project.id} className="flex items-center justify-between text-sm">
                                <span className="text-gray-700 flex-1 truncate">{project.name}</span>
                                <div className="flex items-center gap-2">
                                    <span className={`font-medium ${stats.isOverBudget ? 'text-red-600' : 'text-gray-900'}`}>
                                        {stats.taskProgress}%
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}