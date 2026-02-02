import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const TYPE_LABELS = {
    tool: 'Werkzeug',
    equipment: 'Gerät',
    vehicle: 'Fahrzeug',
    appliance: 'Maschine',
    other: 'Sonstiges'
};

export default function AssetUtilizationChart({ assets }) {
    const utilizationData = React.useMemo(() => {
        const typeStats = assets.reduce((acc, asset) => {
            const type = asset.asset_type || 'other';
            if (!acc[type]) {
                acc[type] = { total: 0, in_use: 0, available: 0, maintenance: 0 };
            }
            acc[type].total += 1;
            if (asset.status === 'in_use') acc[type].in_use += 1;
            if (asset.status === 'available') acc[type].available += 1;
            if (asset.status === 'maintenance') acc[type].maintenance += 1;
            return acc;
        }, {});

        return Object.entries(typeStats).map(([type, stats]) => ({
            name: TYPE_LABELS[type] || type,
            'Im Einsatz': stats.in_use,
            'Verfügbar': stats.available,
            'Wartung': stats.maintenance,
            'Auslastung %': stats.total > 0 ? ((stats.in_use / stats.total) * 100).toFixed(0) : 0
        }));
    }, [assets]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Auslastung nach Asset-Typ</CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={utilizationData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="Im Einsatz" fill="#3b82f6" />
                        <Bar dataKey="Verfügbar" fill="#10b981" />
                        <Bar dataKey="Wartung" fill="#f59e0b" />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}