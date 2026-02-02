import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, TrendingUp, DollarSign, Clock, Percent } from 'lucide-react';
import { toast } from 'sonner';

export default function ProjectProfitabilityReport({ filters }) {
    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const { data: timeEntries = [] } = useQuery({
        queryKey: ['timeEntries'],
        queryFn: () => base44.entities.TimeEntry.list('-start_time', 2000)
    });

    const { data: invoices = [] } = useQuery({
        queryKey: ['invoices'],
        queryFn: () => base44.entities.Invoice.list()
    });

    const { data: users = [] } = useQuery({
        queryKey: ['users'],
        queryFn: () => base44.entities.User.list()
    });

    const filteredProjects = projects.filter(project => {
        if (filters.projectId !== 'all' && project.id !== filters.projectId) return false;
        if (filters.teamId !== 'all' && project.team_id !== filters.teamId) return false;
        return true;
    });

    const calculateProjectProfitability = (project) => {
        const projectEntries = timeEntries.filter(e => e.project_id === project.id);
        const projectInvoices = invoices.filter(i => i.project_id === project.id);

        const totalHours = projectEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
        
        const totalCost = projectEntries.reduce((sum, e) => {
            const user = users.find(u => u.email === e.user_email);
            const rate = project.hourly_rate || user?.hourly_rate || 50;
            return sum + ((e.duration_minutes / 60) * rate);
        }, 0);

        const totalRevenue = projectInvoices
            .filter(i => i.status === 'paid')
            .reduce((sum, i) => sum + i.total_amount, 0);

        const profit = totalRevenue - totalCost;
        const profitMargin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;

        return {
            name: project.name,
            hours: totalHours,
            cost: totalCost,
            revenue: totalRevenue,
            profit: profit,
            profitMargin: profitMargin
        };
    };

    const profitabilityData = filteredProjects.map(calculateProjectProfitability);
    
    const totalStats = profitabilityData.reduce((acc, p) => ({
        hours: acc.hours + p.hours,
        cost: acc.cost + p.cost,
        revenue: acc.revenue + p.revenue,
        profit: acc.profit + p.profit
    }), { hours: 0, cost: 0, revenue: 0, profit: 0 });

    totalStats.profitMargin = totalStats.revenue > 0 ? (totalStats.profit / totalStats.revenue) * 100 : 0;

    const profitableProjects = profitabilityData.filter(p => p.profit > 0).length;
    const unprofitableProjects = profitabilityData.filter(p => p.profit <= 0).length;

    const profitDistribution = [
        { name: 'Profitabel', value: profitableProjects, color: '#10b981' },
        { name: 'Nicht profitabel', value: unprofitableProjects, color: '#ef4444' }
    ];

    const exportReport = () => {
        const csvContent = [
            ['Projekt', 'Stunden', 'Kosten (€)', 'Umsatz (€)', 'Gewinn (€)', 'Marge (%)'],
            ...profitabilityData.map(p => [
                p.name,
                p.hours.toFixed(2),
                p.cost.toFixed(2),
                p.revenue.toFixed(2),
                p.profit.toFixed(2),
                p.profitMargin.toFixed(2)
            ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `project-profitability-${new Date().toISOString().split('T')[0]}.csv`;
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
                            Projekt-Profitabilität
                        </CardTitle>
                        <Button variant="outline" size="sm" onClick={exportReport}>
                            <Download className="w-4 h-4 mr-2" />
                            Exportieren
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                        <div className="p-4 border rounded-lg">
                            <div className="flex items-center gap-2 text-gray-600 mb-1">
                                <Clock className="w-4 h-4" />
                                <p className="text-sm">Gesamt Stunden</p>
                            </div>
                            <p className="text-2xl font-bold">{totalStats.hours.toFixed(0)}</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                            <div className="flex items-center gap-2 text-gray-600 mb-1">
                                <DollarSign className="w-4 h-4" />
                                <p className="text-sm">Kosten</p>
                            </div>
                            <p className="text-2xl font-bold text-red-600">{totalStats.cost.toFixed(0)} €</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                            <div className="flex items-center gap-2 text-gray-600 mb-1">
                                <DollarSign className="w-4 h-4" />
                                <p className="text-sm">Umsatz</p>
                            </div>
                            <p className="text-2xl font-bold text-blue-600">{totalStats.revenue.toFixed(0)} €</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                            <div className="flex items-center gap-2 text-gray-600 mb-1">
                                <TrendingUp className="w-4 h-4" />
                                <p className="text-sm">Gewinn</p>
                            </div>
                            <p className={`text-2xl font-bold ${totalStats.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {totalStats.profit.toFixed(0)} €
                            </p>
                        </div>
                        <div className="p-4 border rounded-lg">
                            <div className="flex items-center gap-2 text-gray-600 mb-1">
                                <Percent className="w-4 h-4" />
                                <p className="text-sm">Marge</p>
                            </div>
                            <p className={`text-2xl font-bold ${totalStats.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {totalStats.profitMargin.toFixed(1)}%
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                            <h4 className="font-semibold mb-4">Gewinn/Verlust nach Projekt</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={profitabilityData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="revenue" name="Umsatz" fill="#3b82f6" />
                                    <Bar dataKey="cost" name="Kosten" fill="#ef4444" />
                                    <Bar dataKey="profit" name="Gewinn" fill="#10b981" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-4">Profitabilitäts-Verteilung</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={profitDistribution}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        label
                                    >
                                        {profitDistribution.map((entry, index) => (
                                            <Cell key={index} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="mt-6">
                        <h4 className="font-semibold mb-4">Profit-Margen</h4>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={profitabilityData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="profitMargin" name="Profit-Marge (%)" stroke="#8b5cf6" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-6 space-y-2">
                        <h4 className="font-semibold mb-3">Projekt-Details</h4>
                        {profitabilityData.map(project => (
                            <div key={project.name} className="p-4 border rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                    <h5 className="font-semibold">{project.name}</h5>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                        project.profit >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                    }`}>
                                        {project.profit >= 0 ? 'Profitabel' : 'Verlust'}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                                    <div>
                                        <p className="text-gray-600">Stunden</p>
                                        <p className="font-medium">{project.hours.toFixed(1)} h</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-600">Kosten</p>
                                        <p className="font-medium text-red-600">{project.cost.toFixed(0)} €</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-600">Umsatz</p>
                                        <p className="font-medium text-blue-600">{project.revenue.toFixed(0)} €</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-600">Gewinn</p>
                                        <p className={`font-medium ${project.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {project.profit.toFixed(0)} €
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-600">Marge</p>
                                        <p className={`font-medium ${project.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {project.profitMargin.toFixed(1)}%
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}