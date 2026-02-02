import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import DashboardCustomizer from '../components/kpi/DashboardCustomizer';
import TaskOverviewWidget from '../components/kpi/TaskOverviewWidget';
import TimeTrackingWidget from '../components/kpi/TimeTrackingWidget';
import ProjectProgressWidget from '../components/kpi/ProjectProgressWidget';
import TeamPerformanceWidget from '../components/kpi/TeamPerformanceWidget';
import { BarChart3, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const WIDGET_COMPONENTS = {
    task_overview: TaskOverviewWidget,
    time_tracking: TimeTrackingWidget,
    project_progress: ProjectProgressWidget,
    team_performance: TeamPerformanceWidget
};

export default function KPIDashboard() {
    const [user, setUser] = useState(null);
    const [selectedTeam, setSelectedTeam] = useState('all');
    const [selectedProject, setSelectedProject] = useState('all');

    useEffect(() => {
        base44.auth.me().then(setUser).catch(() => {});
    }, []);

    const { data: teams = [] } = useQuery({
        queryKey: ['teams'],
        queryFn: () => base44.entities.Team.list()
    });

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const { data: widgets = [], refetch: refetchWidgets } = useQuery({
        queryKey: ['dashboardWidgets', user?.email],
        queryFn: () => base44.entities.DashboardWidget.filter({ user_email: user.email, is_visible: true }),
        enabled: !!user
    });

    const getWidgetConfig = () => {
        return {
            team_id: selectedTeam !== 'all' ? selectedTeam : null,
            project_id: selectedProject !== 'all' ? selectedProject : null
        };
    };

    return (
        <AuthGuard>
            <FeatureGate requiredTier="pro" featureName="KPI Dashboard">
                <div className="min-h-screen bg-gray-50 p-6">
                        <div className="max-w-7xl mx-auto">
                        <div className="mb-6">
                            <div className="flex items-center justify-between mb-4">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                                    <BarChart3 className="w-8 h-8 text-blue-600" />
                                    KPI Dashboard
                                </h1>
                                <p className="text-gray-600">
                                    Übersicht über wichtige Kennzahlen und Performance-Metriken
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button variant="outline" size="sm" onClick={() => refetchWidgets()}>
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Aktualisieren
                                </Button>
                                {user && (
                                    <DashboardCustomizer
                                        user={user}
                                        selectedTeam={selectedTeam !== 'all' ? selectedTeam : null}
                                        selectedProject={selectedProject !== 'all' ? selectedProject : null}
                                    />
                                )}
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="text-sm font-medium mb-2 block">Team Filter</label>
                                <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Alle Teams" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Alle Teams</SelectItem>
                                        {teams.map(team => (
                                            <SelectItem key={team.id} value={team.id}>
                                                {team.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex-1">
                                <label className="text-sm font-medium mb-2 block">Projekt Filter</label>
                                <Select value={selectedProject} onValueChange={setSelectedProject}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Alle Projekte" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Alle Projekte</SelectItem>
                                        {projects.map(project => (
                                            <SelectItem key={project.id} value={project.id}>
                                                {project.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>

                    {widgets.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {widgets.map(widget => {
                                const WidgetComponent = WIDGET_COMPONENTS[widget.widget_type];
                                if (!WidgetComponent) return null;

                                return (
                                    <div key={widget.id} className="col-span-1">
                                        <WidgetComponent config={getWidgetConfig()} />
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                Kein Dashboard konfiguriert
                            </h3>
                            <p className="text-gray-600 mb-4">
                                Passen Sie Ihr Dashboard an, um Widgets anzuzeigen
                            </p>
                            {user && (
                                <DashboardCustomizer
                                    user={user}
                                    selectedTeam={selectedTeam !== 'all' ? selectedTeam : null}
                                    selectedProject={selectedProject !== 'all' ? selectedProject : null}
                                />
                            )}
                        </div>
                    )}
                </div>
            </div>
            </FeatureGate>
        </AuthGuard>
    );
}