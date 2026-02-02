import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Download, Briefcase } from 'lucide-react';
import { toast } from 'sonner';

export default function ProjectProgressReport({ filters }) {
    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks'],
        queryFn: () => base44.entities.Task.list('-updated_date', 1000)
    });

    const filteredProjects = projects.filter(project => {
        if (filters.projectId !== 'all' && project.id !== filters.projectId) return false;
        if (filters.teamId !== 'all' && project.team_id !== filters.teamId) return false;
        return true;
    });

    const projectStats = filteredProjects.map(project => {
        const projectTasks = tasks.filter(t => t.project_id === project.id);
        const completedTasks = projectTasks.filter(t => t.status === 'done').length;
        const totalTasks = projectTasks.length;
        const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

        return {
            name: project.name,
            total: totalTasks,
            completed: completedTasks,
            inProgress: projectTasks.filter(t => t.status === 'in_progress').length,
            todo: projectTasks.filter(t => t.status === 'todo').length,
            progress: progress.toFixed(1),
            status: project.status
        };
    });

    const exportReport = () => {
        const csvContent = [
            ['Projekt', 'Gesamt', 'Erledigt', 'In Bearbeitung', 'Offen', 'Fortschritt %'],
            ...projectStats.map(p => [p.name, p.total, p.completed, p.inProgress, p.todo, p.progress])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `project-progress-report-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        toast.success('Bericht exportiert');
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Briefcase className="w-5 h-5" />
                            Projektfortschritt
                        </CardTitle>
                        <Button variant="outline" size="sm" onClick={exportReport}>
                            <Download className="w-4 h-4 mr-2" />
                            Exportieren
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6 mb-6">
                        {projectStats.map(project => (
                            <div key={project.name} className="p-4 border rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="font-semibold">{project.name}</h4>
                                    <span className="text-sm font-medium text-blue-600">
                                        {project.progress}%
                                    </span>
                                </div>
                                <Progress value={parseFloat(project.progress)} className="mb-2" />
                                <div className="flex gap-4 text-sm text-gray-600">
                                    <span>Gesamt: {project.total}</span>
                                    <span>•</span>
                                    <span className="text-green-600">Erledigt: {project.completed}</span>
                                    <span>•</span>
                                    <span className="text-yellow-600">In Bearbeitung: {project.inProgress}</span>
                                    <span>•</span>
                                    <span className="text-gray-500">Offen: {project.todo}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div>
                        <h4 className="font-semibold mb-4">Task-Verteilung nach Projekt</h4>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={projectStats}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="completed" name="Erledigt" fill="#10b981" />
                                <Bar dataKey="inProgress" name="In Bearbeitung" fill="#f59e0b" />
                                <Bar dataKey="todo" name="Offen" fill="#ef4444" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}