import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const STATUS_COLORS = {
    available: '#10b981',
    in_use: '#3b82f6',
    maintenance: '#f59e0b',
    broken: '#ef4444',
    retired: '#6b7280'
};

const STATUS_LABELS = {
    available: 'Verfügbar',
    in_use: 'Im Einsatz',
    maintenance: 'Wartung',
    broken: 'Defekt',
    retired: 'Außer Betrieb'
};

export default function AssetStatusChart({ assets }) {
    const statusData = React.useMemo(() => {
        const counts = assets.reduce((acc, asset) => {
            const status = asset.status || 'available';
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(counts).map(([status, count]) => ({
            name: STATUS_LABELS[status] || status,
            value: count,
            color: STATUS_COLORS[status] || '#9ca3af'
        }));
    }, [assets]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Asset Status Verteilung</CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={statusData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                        >
                            {statusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}