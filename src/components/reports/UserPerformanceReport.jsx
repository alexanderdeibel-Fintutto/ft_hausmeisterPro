import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, Users, Trophy } from 'lucide-react';
import { toast } from 'sonner';

export default function UserPerformanceReport({ filters }) {
    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks'],
        queryFn: () => base44.entities.Task.list('-updated_date', 1000)
    });

    const { data: assignments = [] } = useQuery({
        queryKey: ['taskAssignments'],
        queryFn: () => base44.entities.TaskAssignment.list('-created_date', 1000)
    });

    const { data: timeEntries = [] } = useQuery({
        queryKey: ['timeEntries'],
        queryFn: () => base44.entities.TimeEntry.list('-created_date', 1000)
    });

    const filteredTasks = tasks.filter(task => {
        if (filters.dateFrom && new Date(task.created_date) < new Date(filters.dateFrom)) return false;
        if (filters.dateTo && new Date(task.created_date) > new Date(filters.dateTo)) return false;
        if (filters.projectId !== 'all' && task.project_id !== filters.projectId) return false;
        if (filters.teamId !== 'all' && task.team_id !== filters.teamId) return false;
        return true;
    });

    // Benutzerstatistiken berechnen
    const userStats = {};
    
    assignments.forEach(assignment => {
        const task = filteredTasks.find(t => t.id === assignment.task_id);
        if (!task) return;

        if (!userStats[assignment.assigned_to_email]) {
            userStats[assignment.assigned_to_email] = {
                email: assignment.assigned_to_email,
                assigned: 0,
                completed: 0,
                inProgress: 0,
                timeTracked: 0
            };
        }

        userStats[assignment.assigned_to_email].assigned++;
        if (task.status === 'done') userStats[assignment.assigned_to_email].completed++;
        if (task.status === 'in_progress') userStats[assignment.assigned_to_email].inProgress++;
    });

    // Zeit-Tracking hinzufügen
    timeEntries.forEach(entry => {
        if (userStats[entry.user_email]) {
            userStats[entry.user_email].timeTracked += entry.duration_minutes || 0;
        }
    });

    const userPerformanceData = Object.values(userStats).map(user => ({
        name: user.email.split('@')[0],
        email: user.email,
        assigned: user.assigned,
        completed: user.completed,
        inProgress: user.inProgress,
        completionRate: user.assigned > 0 ? ((user.completed / user.assigned) * 100).toFixed(1) : 0,
        hoursTracked: (user.timeTracked / 60).toFixed(1)
    })).sort((a, b) => b.completed - a.completed);

    const topPerformers = userPerformanceData.slice(0, 5);

    const exportReport = () => {
        const csvContent = [
            ['Benutzer', 'Zugewiesen', 'Erledigt', 'In Bearbeitung', 'Abschlussrate %', 'Stunden'],
            ...userPerformanceData.map(u => [u.email, u.assigned, u.completed, u.inProgress, u.completionRate, u.hoursTracked])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `user-performance-report-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        toast.success('Bericht exportiert');
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            Benutzerleistung
                        </CardTitle>
                        <Button variant="outline" size="sm" onClick={exportReport}>
                            <Download className="w-4 h-4 mr-2" />
                            Exportieren
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="mb-6">
                        <h4 className="font-semibold mb-4 flex items-center gap-2">
                            <Trophy className="w-5 h-5 text-yellow-500" />
                            Top 5 Performer
                        </h4>
                        <div className="space-y-3">
                            {topPerformers.map((user, index) => (
                                <div key={user.email} className="flex items-center gap-4 p-3 border rounded-lg">
                                    <div className="flex items-center gap-3 flex-1">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                                            #{index + 1}
                                        </div>
                                        <Avatar>
                                            <AvatarFallback>
                                                {user.name.substring(0, 2).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-medium">{user.name}</p>
                                            <p className="text-sm text-gray-600">{user.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-6 text-sm">
                                        <div className="text-center">
                                            <p className="font-bold text-lg text-green-600">{user.completed}</p>
                                            <p className="text-gray-600">Erledigt</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="font-bold text-lg text-blue-600">{user.completionRate}%</p>
                                            <p className="text-gray-600">Abschluss</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="font-bold text-lg text-purple-600">{user.hoursTracked}h</p>
                                            <p className="text-gray-600">Stunden</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <h4 className="font-semibold mb-4">Erledigte Tasks pro Benutzer</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={userPerformanceData.slice(0, 10)}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="completed" name="Erledigt" fill="#10b981" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-4">Abschlussrate nach Benutzer</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={userPerformanceData.slice(0, 10)}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="completionRate" name="Abschlussrate %" fill="#3b82f6" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}