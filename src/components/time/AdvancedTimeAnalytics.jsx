import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Clock, TrendingUp, Target, AlertCircle, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function AdvancedTimeAnalytics() {
    const [dateRange, setDateRange] = useState('month');
    const [selectedProject, setSelectedProject] = useState('all');

    const { data: timeEntries = [] } = useQuery({
        queryKey: ['timeEntries'],
        queryFn: () => base44.entities.TimeEntry.list('-start_time', 2000)
    });

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks'],
        queryFn: () => base44.entities.Task.list()
    });

    const { data: users = [] } = useQuery({
        queryKey: ['users'],
        queryFn: () => base44.entities.User.list()
    });

    // Filtere TimeEntries nach Datum
    const getFilteredEntries = () => {
        const now = new Date();
        return timeEntries.filter(entry => {
            const entryDate = new Date(entry.start_time);
            if (selectedProject !== 'all' && entry.project_id !== selectedProject) return false;

            switch (dateRange) {
                case 'week':
                    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    return entryDate >= weekAgo;
                case 'month':
                    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                    return entryDate >= monthAgo;
                case 'quarter':
                    const quarterAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                    return entryDate >= quarterAgo;
                case 'year':
                    const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
                    return entryDate >= yearAgo;
                default:
                    return true;
            }
        });
    };

    const filteredEntries = getFilteredEntries();

    // 1. Zeitaufteilung nach Projekten
    const getTimeByProject = () => {
        const projectTime = {};
        filteredEntries.forEach(entry => {
            const project = projects.find(p => p.id === entry.project_id);
            const projectName = project?.name || 'Ohne Projekt';
            if (!projectTime[projectName]) {
                projectTime[projectName] = 0;
            }
            projectTime[projectName] += entry.duration_minutes / 60;
        });

        return Object.entries(projectTime).map(([name, hours]) => ({
            name,
            hours: parseFloat(hours.toFixed(2))
        })).sort((a, b) => b.hours - a.hours);
    };

    // 2. Zeitaufteilung nach Tasks
    const getTimeByTask = () => {
        const taskTime = {};
        filteredEntries.forEach(entry => {
            const task = tasks.find(t => t.id === entry.task_id);
            const taskTitle = task?.title || 'Ohne Task';
            if (!taskTime[taskTitle]) {
                taskTime[taskTitle] = 0;
            }
            taskTime[taskTitle] += entry.duration_minutes / 60;
        });

        return Object.entries(taskTime)
            .map(([name, hours]) => ({
                name: name.length > 30 ? name.substring(0, 30) + '...' : name,
                hours: parseFloat(hours.toFixed(2))
            }))
            .sort((a, b) => b.hours - a.hours)
            .slice(0, 10);
    };

    // 3. Durchschnittliche Bearbeitungszeit pro Task-Priorität
    const getAvgTimeByPriority = () => {
        const priorityStats = {};
        
        tasks.forEach(task => {
            const taskEntries = filteredEntries.filter(e => e.task_id === task.id);
            if (taskEntries.length === 0) return;

            const totalHours = taskEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
            const priority = task.priority || 'medium';

            if (!priorityStats[priority]) {
                priorityStats[priority] = { totalHours: 0, count: 0 };
            }
            priorityStats[priority].totalHours += totalHours;
            priorityStats[priority].count += 1;
        });

        return Object.entries(priorityStats).map(([priority, stats]) => ({
            priority,
            avgHours: parseFloat((stats.totalHours / stats.count).toFixed(2)),
            count: stats.count
        }));
    };

    // 4. Durchschnittliche Bearbeitungszeit pro Task-Status
    const getAvgTimeByStatus = () => {
        const statusStats = {};
        
        tasks.forEach(task => {
            const taskEntries = filteredEntries.filter(e => e.task_id === task.id);
            if (taskEntries.length === 0) return;

            const totalHours = taskEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
            const status = task.status || 'todo';

            if (!statusStats[status]) {
                statusStats[status] = { totalHours: 0, count: 0 };
            }
            statusStats[status].totalHours += totalHours;
            statusStats[status].count += 1;
        });

        return Object.entries(statusStats).map(([status, stats]) => ({
            status,
            avgHours: parseFloat((stats.totalHours / stats.count).toFixed(2)),
            count: stats.count
        }));
    };

    // 5. Geschätzte vs. tatsächliche Zeit
    const getEstimatedVsActual = () => {
        const comparison = [];

        tasks.forEach(task => {
            if (!task.estimated_hours) return;

            const taskEntries = filteredEntries.filter(e => e.task_id === task.id);
            if (taskEntries.length === 0) return;

            const actualHours = taskEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
            const deviation = ((actualHours - task.estimated_hours) / task.estimated_hours) * 100;

            comparison.push({
                name: task.title.length > 25 ? task.title.substring(0, 25) + '...' : task.title,
                estimated: task.estimated_hours,
                actual: parseFloat(actualHours.toFixed(2)),
                deviation: parseFloat(deviation.toFixed(1))
            });
        });

        return comparison.sort((a, b) => Math.abs(b.deviation) - Math.abs(a.deviation)).slice(0, 10);
    };

    // 6. Zeiterfassung über Zeit
    const getTimeOverTime = () => {
        const dailyTime = {};
        
        filteredEntries.forEach(entry => {
            const date = new Date(entry.start_time).toISOString().split('T')[0];
            if (!dailyTime[date]) {
                dailyTime[date] = 0;
            }
            dailyTime[date] += entry.duration_minutes / 60;
        });

        return Object.entries(dailyTime)
            .map(([date, hours]) => ({
                date: new Date(date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }),
                hours: parseFloat(hours.toFixed(2))
            }))
            .sort((a, b) => a.date.localeCompare(b.date))
            .slice(-30);
    };

    const projectTimeData = getTimeByProject();
    const taskTimeData = getTimeByTask();
    const priorityData = getAvgTimeByPriority();
    const statusData = getAvgTimeByStatus();
    const estimatedVsActualData = getEstimatedVsActual();
    const timeOverTimeData = getTimeOverTime();

    const totalHours = filteredEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
    const totalTasks = [...new Set(filteredEntries.map(e => e.task_id))].length;
    const avgHoursPerTask = totalTasks > 0 ? totalHours / totalTasks : 0;

    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

    const exportData = () => {
        const csvData = [
            ['Bericht: Erweiterte Zeitanalyse'],
            ['Zeitraum:', dateRange],
            [''],
            ['Zusammenfassung'],
            ['Gesamt Stunden:', totalHours.toFixed(2)],
            ['Anzahl Tasks:', totalTasks],
            ['Durchschn. Stunden/Task:', avgHoursPerTask.toFixed(2)],
            [''],
            ['Zeit nach Projekt'],
            ['Projekt', 'Stunden'],
            ...projectTimeData.map(p => [p.name, p.hours]),
            [''],
            ['Geschätzt vs. Tatsächlich'],
            ['Task', 'Geschätzt', 'Tatsächlich', 'Abweichung %'],
            ...estimatedVsActualData.map(d => [d.name, d.estimated, d.actual, d.deviation])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csvData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `zeitanalyse-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        toast.success('Bericht exportiert');
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-blue-600" />
                            Erweiterte Zeitanalyse
                        </CardTitle>
                        <div className="flex gap-2">
                            <Select value={dateRange} onValueChange={setDateRange}>
                                <SelectTrigger className="w-40">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="week">Letzte Woche</SelectItem>
                                    <SelectItem value="month">Letzter Monat</SelectItem>
                                    <SelectItem value="quarter">Letztes Quartal</SelectItem>
                                    <SelectItem value="year">Letztes Jahr</SelectItem>
                                    <SelectItem value="all">Alle Zeit</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={selectedProject} onValueChange={setSelectedProject}>
                                <SelectTrigger className="w-40">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Alle Projekte</SelectItem>
                                    {projects.map(p => (
                                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button variant="outline" size="sm" onClick={exportData}>
                                <Download className="w-4 h-4 mr-2" />
                                Export
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="p-4 border rounded-lg">
                            <div className="flex items-center gap-2 text-gray-600 mb-1">
                                <Clock className="w-4 h-4" />
                                <p className="text-sm">Gesamt Stunden</p>
                            </div>
                            <p className="text-2xl font-bold text-blue-600">{totalHours.toFixed(1)} h</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                            <div className="flex items-center gap-2 text-gray-600 mb-1">
                                <Target className="w-4 h-4" />
                                <p className="text-sm">Anzahl Tasks</p>
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{totalTasks}</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                            <div className="flex items-center gap-2 text-gray-600 mb-1">
                                <TrendingUp className="w-4 h-4" />
                                <p className="text-sm">Ø Stunden/Task</p>
                            </div>
                            <p className="text-2xl font-bold text-green-600">{avgHoursPerTask.toFixed(1)} h</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                            <h4 className="font-semibold mb-4">Zeitaufteilung nach Projekten</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={projectTimeData}
                                        dataKey="hours"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        label={(entry) => `${entry.name}: ${entry.hours}h`}
                                    >
                                        {projectTimeData.map((entry, index) => (
                                            <Cell key={index} fill={colors[index % colors.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-4">Top 10 Tasks nach Zeitaufwand</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={taskTimeData} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis type="number" />
                                    <YAxis type="category" dataKey="name" width={150} fontSize={12} />
                                    <Tooltip />
                                    <Bar dataKey="hours" name="Stunden" fill="#3b82f6" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="mt-6">
                        <h4 className="font-semibold mb-4">Zeitverlauf (letzte 30 Tage)</h4>
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={timeOverTimeData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="hours" name="Stunden" stroke="#3b82f6" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                        <div>
                            <h4 className="font-semibold mb-4">Ø Bearbeitungszeit nach Priorität</h4>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={priorityData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="priority" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="avgHours" name="Ø Stunden" fill="#10b981" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-4">Ø Bearbeitungszeit nach Status</h4>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={statusData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="status" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="avgHours" name="Ø Stunden" fill="#f59e0b" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="mt-6">
                        <h4 className="font-semibold mb-4 flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 text-orange-600" />
                            Geschätzt vs. Tatsächlich (Top 10 Abweichungen)
                        </h4>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={estimatedVsActualData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} fontSize={11} />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="estimated" name="Geschätzt" fill="#94a3b8" />
                                <Bar dataKey="actual" name="Tatsächlich" fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                        <div className="mt-4 space-y-2">
                            {estimatedVsActualData.slice(0, 5).map((item, idx) => (
                                <div key={idx} className="p-3 border rounded-lg flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-sm">{item.name}</p>
                                        <p className="text-xs text-gray-600">
                                            Geschätzt: {item.estimated}h | Tatsächlich: {item.actual}h
                                        </p>
                                    </div>
                                    <div className={`px-3 py-1 rounded text-sm font-bold ${
                                        item.deviation > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                    }`}>
                                        {item.deviation > 0 ? '+' : ''}{item.deviation}%
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}