import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../contexts/OrgContext';
import { Package, CheckCircle2, Clock, Wrench, XCircle, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function AssetStatusWidget() {
    const { selectedOrgId } = useOrg();

    const { data: assets = [], isLoading } = useQuery({
        queryKey: ['assets-status-widget', selectedOrgId],
        queryFn: () => base44.entities.Asset.filter({ org_id: selectedOrgId }),
        enabled: !!selectedOrgId
    });

    const stats = {
        total: assets.length,
        available: assets.filter(a => a.status === 'available').length,
        in_use: assets.filter(a => a.status === 'in_use').length,
        maintenance: assets.filter(a => a.status === 'maintenance').length,
        broken: assets.filter(a => a.status === 'broken').length
    };

    const statusItems = [
        { 
            label: 'Verfügbar', 
            count: stats.available, 
            icon: CheckCircle2, 
            color: 'text-green-600',
            bgColor: 'bg-green-50',
            percentage: stats.total > 0 ? Math.round((stats.available / stats.total) * 100) : 0
        },
        { 
            label: 'Im Einsatz', 
            count: stats.in_use, 
            icon: Clock, 
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            percentage: stats.total > 0 ? Math.round((stats.in_use / stats.total) * 100) : 0
        },
        { 
            label: 'Wartung', 
            count: stats.maintenance, 
            icon: Wrench, 
            color: 'text-orange-600',
            bgColor: 'bg-orange-50',
            percentage: stats.total > 0 ? Math.round((stats.maintenance / stats.total) * 100) : 0
        },
        { 
            label: 'Defekt', 
            count: stats.broken, 
            icon: XCircle, 
            color: 'text-red-600',
            bgColor: 'bg-red-50',
            percentage: stats.total > 0 ? Math.round((stats.broken / stats.total) * 100) : 0
        }
    ];

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Asset-Übersicht</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="animate-pulse space-y-3">
                        <div className="h-4 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded"></div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Asset-Übersicht</CardTitle>
                    <Link to={createPageUrl('Assets')}>
                        <button className="text-xs text-blue-600 hover:text-blue-700">
                            Alle anzeigen
                        </button>
                    </Link>
                </div>
            </CardHeader>
            <CardContent>
                <div className="mb-4">
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-gray-900">{stats.total}</span>
                        <span className="text-sm text-gray-600">Assets gesamt</span>
                    </div>
                </div>

                <div className="space-y-3">
                    {statusItems.map((item) => (
                        <div key={item.label} className="space-y-1">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className={`p-1.5 rounded ${item.bgColor}`}>
                                        <item.icon className={`w-4 h-4 ${item.color}`} />
                                    </div>
                                    <span className="text-sm font-medium text-gray-700">
                                        {item.label}
                                    </span>
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-lg font-semibold text-gray-900">
                                        {item.count}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        {item.percentage}%
                                    </span>
                                </div>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                                <div
                                    className={`h-1.5 rounded-full ${item.bgColor.replace('50', '600')}`}
                                    style={{ width: `${item.percentage}%` }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>

                {stats.maintenance > 0 && (
                    <div className="mt-4 p-3 bg-orange-50 rounded-lg">
                        <div className="flex items-start gap-2">
                            <Wrench className="w-4 h-4 text-orange-600 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-xs font-medium text-orange-900">
                                    {stats.maintenance} Asset{stats.maintenance !== 1 ? 's' : ''} in Wartung
                                </p>
                                <p className="text-xs text-orange-700 mt-0.5">
                                    Wartung sollte baldmöglichst abgeschlossen werden
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {stats.broken > 0 && (
                    <div className="mt-2 p-3 bg-red-50 rounded-lg">
                        <div className="flex items-start gap-2">
                            <XCircle className="w-4 h-4 text-red-600 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-xs font-medium text-red-900">
                                    {stats.broken} defekte{stats.broken !== 1 ? 's' : ''} Asset{stats.broken !== 1 ? 's' : ''}
                                </p>
                                <p className="text-xs text-red-700 mt-0.5">
                                    Reparatur erforderlich
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}