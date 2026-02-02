import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function TaskStatusReport({ filters }) {
    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks'],
        queryFn: () => base44.entities.Task.list('-updated_date', 1000)
    });

    const filteredTasks = tasks.filter(task => {
        if (filters.dateFrom && new Date(task.created_date) < new Date(filters.dateFrom)) return false;
        if (filters.dateTo && new Date(task.created_date) > new Date(filters.dateTo)) return false;
        if (filters.projectId !== 'all' && task.project_id !== filters.projectId) return false;
        if (filters.teamId !== 'all' && task.team_id !== filters.teamId) return false;
        return true;
    });

    const statusData = [
        { name: 'Offen', value: filteredTasks.filter(t => t.status === 'todo').length, color: '#ef4444' },
        { name: 'In Bearbeitung', value: filteredTasks.filter(t => t.status === 'in_progress').length, color: '#f59e0b' },
        { name: 'Erledigt', value: filteredTasks.filter(t => t.status === 'done').length, color: '#10b981' },
        { name: 'Blockiert', value: filteredTasks.filter(t => t.status === 'blocked').length, color: '#6b7280' }
    ];

    const priorityData = [
        { name: 'Niedrig', count: filteredTasks.filter(t => t.priority === 'low').length },
        { name: 'Mittel', count: filteredTasks.filter(t => t.priority === 'medium').length },
        { name: 'Hoch', count: filteredTasks.filter(t => t.priority === 'high').length },
        { name: 'Kritisch', count: filteredTasks.filter(t => t.priority === 'critical').length },
        { name: 'Dringend', count: filteredTasks.filter(t => t.priority === 'urgent').length }
    ];

    const exportReport = () => {
        const csvContent = [
            ['Status', 'Anzahl'],
            ...statusData.map(d => [d.name, d.value])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `task-status-report-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        toast.success('Bericht exportiert');
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5" />
                            Task-Status Übersicht
                        </CardTitle>
                        <Button variant="outline" size="sm" onClick={exportReport}>
                            <Download className="w-4 h-4 mr-2" />
                            Exportieren
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-4 gap-4 mb-6">
                        {statusData.map(stat => (
                            <div key={stat.name} className="p-4 border rounded-lg">
                                <p className="text-sm text-gray-600">{stat.name}</p>
                                <p className="text-2xl font-bold mt-1" style={{ color: stat.color }}>
                                    {stat.value}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    {((stat.value / filteredTasks.length) * 100 || 0).toFixed(1)}%
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <h4 className="font-semibold mb-4">Status-Verteilung</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        label
                                    >
                                        {statusData.map((entry, index) => (
                                            <Cell key={index} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-4">Prioritäten-Verteilung</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={priorityData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="count" fill="#3b82f6" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}