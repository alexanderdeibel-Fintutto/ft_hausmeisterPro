import React, { useState, useMemo } from 'react';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Folder, Clock, CheckCircle, AlertCircle, TrendingUp, DollarSign, Users, Filter, Search, ArrowUpDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function ProjectOverview() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [teamFilter, setTeamFilter] = useState('all');
    const [sortBy, setSortBy] = useState('name');
    const [sortOrder, setSortOrder] = useState('asc');

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks'],
        queryFn: () => base44.entities.Task.list()
    });

    const { data: timeEntries = [] } = useQuery({
        queryKey: ['timeEntries'],
        queryFn: () => base44.entities.TimeEntry.list('-start_time', 2000)
    });

    const { data: teams = [] } = useQuery({
        queryKey: ['teams'],
        queryFn: () => base44.entities.Team.list()
    });

    // Berechne Metriken für jedes Projekt
    const projectMetrics = useMemo(() => {
        return projects.map(project => {
            const projectTasks = tasks.filter(t => t.project_id === project.id);
            const projectTimeEntries = timeEntries.filter(e => e.project_id === project.id);

            const totalTasks = projectTasks.length;
            const completedTasks = projectTasks.filter(t => t.status === 'done').length;
            const openTasks = totalTasks - completedTasks;
            const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

            const totalHours = projectTimeEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
            const totalCost = totalHours * (project.hourly_rate || 0);

            const budgetUsed = project.total_budget > 0 ? (totalCost / project.total_budget) * 100 : 0;
            const budgetStatus = budgetUsed > 100 ? 'over' : budgetUsed > 80 ? 'warning' : 'good';

            const highPriorityTasks = projectTasks.filter(t => t.priority === 'high' && t.status !== 'done').length;
            const overdueTasks = projectTasks.filter(t => {
                if (!t.due_date || t.status === 'done') return false;
                return new Date(t.due_date) < new Date();
            }).length;

            return {
                ...project,
                totalTasks,
                completedTasks,
                openTasks,
                completionRate,
                totalHours,
                totalCost,
                budgetUsed,
                budgetStatus,
                highPriorityTasks,
                overdueTasks
            };
        });
    }, [projects, tasks, timeEntries]);

    // Filter und Sortierung
    const filteredAndSortedProjects = useMemo(() => {
        let filtered = projectMetrics.filter(project => {
            const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
            const matchesTeam = teamFilter === 'all' || project.team_id === teamFilter;
            return matchesSearch && matchesStatus && matchesTeam;
        });

        filtered.sort((a, b) => {
            let aVal, bVal;
            switch (sortBy) {
                case 'name':
                    aVal = a.name.toLowerCase();
                    bVal = b.name.toLowerCase();
                    break;
                case 'completion':
                    aVal = a.completionRate;
                    bVal = b.completionRate;
                    break;
                case 'hours':
                    aVal = a.totalHours;
                    bVal = b.totalHours;
                    break;
                case 'budget':
                    aVal = a.budgetUsed;
                    bVal = b.budgetUsed;
                    break;
                case 'tasks':
                    aVal = a.openTasks;
                    bVal = b.openTasks;
                    break;
                default:
                    aVal = a.name;
                    bVal = b.name;
            }

            if (typeof aVal === 'string') {
                return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
            }
            return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        });

        return filtered;
    }, [projectMetrics, searchTerm, statusFilter, teamFilter, sortBy, sortOrder]);

    // Gesamtstatistiken
    const totalStats = useMemo(() => {
        return {
            totalProjects: filteredAndSortedProjects.length,
            totalHours: filteredAndSortedProjects.reduce((sum, p) => sum + p.totalHours, 0),
            totalTasks: filteredAndSortedProjects.reduce((sum, p) => sum + p.totalTasks, 0),
            totalOpenTasks: filteredAndSortedProjects.reduce((sum, p) => sum + p.openTasks, 0),
            totalBudget: filteredAndSortedProjects.reduce((sum, p) => sum + (p.total_budget || 0), 0),
            totalCost: filteredAndSortedProjects.reduce((sum, p) => sum + p.totalCost, 0)
        };
    }, [filteredAndSortedProjects]);

    // Daten für Visualisierungen
    const statusDistribution = useMemo(() => {
        const dist = {};
        filteredAndSortedProjects.forEach(p => {
            dist[p.status] = (dist[p.status] || 0) + 1;
        });
        return Object.entries(dist).map(([status, count]) => ({ status, count }));
    }, [filteredAndSortedProjects]);

    const topProjectsByHours = useMemo(() => {
        return [...filteredAndSortedProjects]
            .sort((a, b) => b.totalHours - a.totalHours)
            .slice(0, 5)
            .map(p => ({ name: p.name, hours: parseFloat(p.totalHours.toFixed(1)) }));
    }, [filteredAndSortedProjects]);

    const statusColors = {
        planning: '#94a3b8',
        active: '#3b82f6',
        on_hold: '#f59e0b',
        completed: '#10b981',
        cancelled: '#ef4444'
    };

    const budgetColors = {
        good: 'text-green-700 bg-green-100',
        warning: 'text-yellow-700 bg-yellow-100',
        over: 'text-red-700 bg-red-100'
    };

    const toggleSortOrder = () => {
        setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    };

    return (
        <AuthGuard>
            <FeatureGate requiredTier="pro" featureName="Projektübersicht">
                <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                            <Folder className="w-8 h-8 text-blue-600" />
                            Projektübersicht
                        </h1>
                        <p className="text-gray-600">
                            Übersicht aller Projekte mit Metriken und Fortschritt
                        </p>
                    </div>

                    {/* Gesamtstatistiken */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 mb-1">Gesamt Projekte</p>
                                        <p className="text-3xl font-bold text-blue-600">{totalStats.totalProjects}</p>
                                    </div>
                                    <Folder className="w-12 h-12 text-blue-600 opacity-20" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 mb-1">Gesamt Stunden</p>
                                        <p className="text-3xl font-bold text-green-600">{totalStats.totalHours.toFixed(1)}h</p>
                                    </div>
                                    <Clock className="w-12 h-12 text-green-600 opacity-20" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 mb-1">Offene Tasks</p>
                                        <p className="text-3xl font-bold text-orange-600">{totalStats.totalOpenTasks}</p>
                                    </div>
                                    <CheckCircle className="w-12 h-12 text-orange-600 opacity-20" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 mb-1">Gesamtkosten</p>
                                        <p className="text-3xl font-bold text-purple-600">{totalStats.totalCost.toFixed(0)}€</p>
                                    </div>
                                    <DollarSign className="w-12 h-12 text-purple-600 opacity-20" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Visualisierungen */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Projektstatus-Verteilung</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={250}>
                                    <PieChart>
                                        <Pie
                                            data={statusDistribution}
                                            dataKey="count"
                                            nameKey="status"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={80}
                                            label={(entry) => `${entry.status}: ${entry.count}`}
                                        >
                                            {statusDistribution.map((entry, index) => (
                                                <Cell key={index} fill={statusColors[entry.status] || '#94a3b8'} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Top 5 Projekte nach Zeitaufwand</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={250}>
                                    <BarChart data={topProjectsByHours}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" angle={-20} textAnchor="end" height={80} fontSize={11} />
                                        <YAxis />
                                        <Tooltip />
                                        <Bar dataKey="hours" name="Stunden" fill="#3b82f6" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Filter und Suche */}
                    <Card className="mb-6">
                        <CardContent className="pt-6">
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <Input
                                        placeholder="Projekt suchen..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>

                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Alle Status</SelectItem>
                                        <SelectItem value="planning">Planung</SelectItem>
                                        <SelectItem value="active">Aktiv</SelectItem>
                                        <SelectItem value="on_hold">Pausiert</SelectItem>
                                        <SelectItem value="completed">Abgeschlossen</SelectItem>
                                        <SelectItem value="cancelled">Abgebrochen</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select value={teamFilter} onValueChange={setTeamFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Team" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Alle Teams</SelectItem>
                                        {teams.map(t => (
                                            <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select value={sortBy} onValueChange={setSortBy}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sortieren nach" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="name">Name</SelectItem>
                                        <SelectItem value="completion">Fortschritt</SelectItem>
                                        <SelectItem value="hours">Zeitaufwand</SelectItem>
                                        <SelectItem value="budget">Budget</SelectItem>
                                        <SelectItem value="tasks">Offene Tasks</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Button onClick={toggleSortOrder} variant="outline">
                                    <ArrowUpDown className="w-4 h-4 mr-2" />
                                    {sortOrder === 'asc' ? 'Aufsteigend' : 'Absteigend'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Projektliste */}
                    <div className="space-y-4">
                        {filteredAndSortedProjects.map(project => (
                            <Card key={project.id} className="hover:shadow-lg transition-shadow">
                                <CardContent className="pt-6">
                                    <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                                        {/* Projektinfo */}
                                        <div className="flex-1">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <h3 className="text-xl font-semibold text-gray-900 mb-1">
                                                        {project.name}
                                                    </h3>
                                                    <p className="text-sm text-gray-600">{project.description}</p>
                                                </div>
                                                <Badge style={{ backgroundColor: statusColors[project.status] || '#94a3b8' }} className="text-white">
                                                    {project.status}
                                                </Badge>
                                            </div>

                                            <div className="flex flex-wrap gap-4 text-sm">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="w-4 h-4 text-gray-400" />
                                                    <span className="font-medium">{project.totalHours.toFixed(1)}h</span>
                                                    <span className="text-gray-500">erfasst</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle className="w-4 h-4 text-gray-400" />
                                                    <span className="font-medium">{project.completedTasks}/{project.totalTasks}</span>
                                                    <span className="text-gray-500">Tasks</span>
                                                </div>
                                                {project.highPriorityTasks > 0 && (
                                                    <div className="flex items-center gap-2 text-orange-600">
                                                        <AlertCircle className="w-4 h-4" />
                                                        <span className="font-medium">{project.highPriorityTasks} hohe Priorität</span>
                                                    </div>
                                                )}
                                                {project.overdueTasks > 0 && (
                                                    <div className="flex items-center gap-2 text-red-600">
                                                        <AlertCircle className="w-4 h-4" />
                                                        <span className="font-medium">{project.overdueTasks} überfällig</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Metriken */}
                                        <div className="flex flex-col gap-4 lg:w-96">
                                            {/* Fortschritt */}
                                            <div>
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-sm font-medium text-gray-700">Fortschritt</span>
                                                    <span className="text-sm font-bold text-blue-600">{project.completionRate.toFixed(0)}%</span>
                                                </div>
                                                <Progress value={project.completionRate} className="h-2" />
                                            </div>

                                            {/* Budget */}
                                            {project.total_budget > 0 && (
                                                <div>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-sm font-medium text-gray-700">Budget</span>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm">{project.totalCost.toFixed(0)}€ / {project.total_budget.toFixed(0)}€</span>
                                                            <Badge className={budgetColors[project.budgetStatus]}>
                                                                {project.budgetUsed.toFixed(0)}%
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                    <Progress 
                                                        value={Math.min(project.budgetUsed, 100)} 
                                                        className="h-2"
                                                    />
                                                </div>
                                            )}

                                            <Link to={createPageUrl('Tasks') + `?project=${project.id}`}>
                                                <Button variant="outline" size="sm" className="w-full">
                                                    Details ansehen
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}

                        {filteredAndSortedProjects.length === 0 && (
                            <Card>
                                <CardContent className="py-12 text-center">
                                    <Folder className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                                    <p className="text-gray-500">Keine Projekte gefunden</p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
            </FeatureGate>
        </AuthGuard>
    );
}