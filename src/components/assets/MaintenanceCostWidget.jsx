import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, DollarSign } from 'lucide-react';
import { format, parseISO, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';
import { de } from 'date-fns/locale';

export default function MaintenanceCostWidget({ maintenanceRecords }) {
    const [timeRange, setTimeRange] = useState('12'); // 6 or 12 months
    const [chartType, setChartType] = useState('line'); // line or bar

    const months = parseInt(timeRange);
    const endDate = new Date();
    const startDate = startOfMonth(subMonths(endDate, months - 1));

    const monthsArray = eachMonthOfInterval({ start: startDate, end: endDate });

    const chartData = monthsArray.map(month => {
        const monthStart = startOfMonth(month);
        const monthEnd = endOfMonth(month);

        const monthRecords = maintenanceRecords.filter(record => {
            if (!record.performed_at) return false;
            const performedDate = parseISO(record.performed_at);
            return performedDate >= monthStart && performedDate <= monthEnd;
        });

        const totalCost = monthRecords.reduce((sum, record) => sum + (record.cost || 0), 0);
        const count = monthRecords.length;

        return {
            month: format(month, 'MMM yyyy', { locale: de }),
            kosten: parseFloat(totalCost.toFixed(2)),
            anzahl: count
        };
    });

    const totalCost = chartData.reduce((sum, item) => sum + item.kosten, 0);
    const avgCost = chartData.length > 0 ? totalCost / chartData.length : 0;

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-blue-600" />
                            Wartungskosten über Zeit
                        </CardTitle>
                        <p className="text-sm text-gray-600 mt-1">
                            Entwicklung der Wartungskosten
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Select value={timeRange} onValueChange={setTimeRange}>
                            <SelectTrigger className="w-32">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="6">6 Monate</SelectItem>
                                <SelectItem value="12">12 Monate</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={chartType} onValueChange={setChartType}>
                            <SelectTrigger className="w-32">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="line">Linie</SelectItem>
                                <SelectItem value="bar">Balken</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="p-4 bg-blue-50 rounded-lg">
                        <div className="flex items-center gap-2 text-blue-700 mb-1">
                            <DollarSign className="w-4 h-4" />
                            <span className="text-sm font-medium">Gesamtkosten</span>
                        </div>
                        <div className="text-2xl font-bold text-blue-900">
                            {totalCost.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                        </div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                        <div className="flex items-center gap-2 text-green-700 mb-1">
                            <TrendingUp className="w-4 h-4" />
                            <span className="text-sm font-medium">Durchschnitt/Monat</span>
                        </div>
                        <div className="text-2xl font-bold text-green-900">
                            {avgCost.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                        </div>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                        <div className="flex items-center gap-2 text-purple-700 mb-1">
                            <TrendingUp className="w-4 h-4" />
                            <span className="text-sm font-medium">Wartungen gesamt</span>
                        </div>
                        <div className="text-2xl font-bold text-purple-900">
                            {chartData.reduce((sum, item) => sum + item.anzahl, 0)}
                        </div>
                    </div>
                </div>

                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        {chartType === 'line' ? (
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis 
                                    dataKey="month" 
                                    angle={-45}
                                    textAnchor="end"
                                    height={80}
                                />
                                <YAxis 
                                    yAxisId="left"
                                    tickFormatter={(value) => `${value}€`}
                                />
                                <YAxis 
                                    yAxisId="right"
                                    orientation="right"
                                />
                                <Tooltip 
                                    formatter={(value, name) => {
                                        if (name === 'kosten') {
                                            return [value.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' }), 'Kosten'];
                                        }
                                        return [value, 'Anzahl'];
                                    }}
                                />
                                <Legend />
                                <Line 
                                    yAxisId="left"
                                    type="monotone" 
                                    dataKey="kosten" 
                                    stroke="#3b82f6" 
                                    strokeWidth={2}
                                    name="Kosten"
                                />
                                <Line 
                                    yAxisId="right"
                                    type="monotone" 
                                    dataKey="anzahl" 
                                    stroke="#10b981" 
                                    strokeWidth={2}
                                    name="Anzahl"
                                />
                            </LineChart>
                        ) : (
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis 
                                    dataKey="month" 
                                    angle={-45}
                                    textAnchor="end"
                                    height={80}
                                />
                                <YAxis 
                                    yAxisId="left"
                                    tickFormatter={(value) => `${value}€`}
                                />
                                <YAxis 
                                    yAxisId="right"
                                    orientation="right"
                                />
                                <Tooltip 
                                    formatter={(value, name) => {
                                        if (name === 'kosten') {
                                            return [value.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' }), 'Kosten'];
                                        }
                                        return [value, 'Anzahl'];
                                    }}
                                />
                                <Legend />
                                <Bar 
                                    yAxisId="left"
                                    dataKey="kosten" 
                                    fill="#3b82f6" 
                                    name="Kosten"
                                />
                                <Bar 
                                    yAxisId="right"
                                    dataKey="anzahl" 
                                    fill="#10b981" 
                                    name="Anzahl"
                                />
                            </BarChart>
                        )}
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}