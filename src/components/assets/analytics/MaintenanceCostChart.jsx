import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format, parseISO, startOfMonth } from 'date-fns';
import { de } from 'date-fns/locale';

export default function MaintenanceCostChart({ maintenance, dateFrom, dateTo }) {
    const costData = React.useMemo(() => {
        // Group by month
        const monthlyData = maintenance.reduce((acc, m) => {
            if (!m.cost || !m.performed_at) return acc;
            
            const date = parseISO(m.performed_at);
            const monthKey = format(startOfMonth(date), 'yyyy-MM');
            
            if (!acc[monthKey]) {
                acc[monthKey] = { total: 0, count: 0 };
            }
            acc[monthKey].total += m.cost;
            acc[monthKey].count += 1;
            return acc;
        }, {});

        // Convert to array and sort
        return Object.entries(monthlyData)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([month, data]) => ({
                month: format(parseISO(month + '-01'), 'MMM yyyy', { locale: de }),
                'Gesamtkosten': parseFloat(data.total.toFixed(2)),
                'Anzahl Wartungen': data.count
            }));
    }, [maintenance]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Wartungskosten im Zeitverlauf</CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={costData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip />
                        <Legend />
                        <Line 
                            yAxisId="left"
                            type="monotone" 
                            dataKey="Gesamtkosten" 
                            stroke="#3b82f6" 
                            strokeWidth={2}
                            dot={{ r: 4 }}
                        />
                        <Line 
                            yAxisId="right"
                            type="monotone" 
                            dataKey="Anzahl Wartungen" 
                            stroke="#10b981" 
                            strokeWidth={2}
                            dot={{ r: 4 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}