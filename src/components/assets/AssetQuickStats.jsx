import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../contexts/OrgContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, AlertTriangle, Wrench, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function AssetQuickStats() {
    const { selectedOrgId } = useOrg();

    const { data: assets = [], isLoading } = useQuery({
        queryKey: ['assets', selectedOrgId],
        queryFn: () => base44.entities.Asset.filter({ org_id: selectedOrgId }),
        enabled: !!selectedOrgId
    });

    if (isLoading) {
        return (
            <Card>
                <CardContent className="p-6">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </CardContent>
            </Card>
        );
    }

    const stats = {
        total: assets.length,
        available: assets.filter(a => a.status === 'available').length,
        in_use: assets.filter(a => a.status === 'in_use').length,
        maintenance: assets.filter(a => a.status === 'maintenance').length,
        broken: assets.filter(a => a.status === 'broken').length,
        maintenanceOverdue: assets.filter(a => 
            a.next_maintenance_date && new Date(a.next_maintenance_date) < new Date()
        ).length
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                        <Package className="w-5 h-5" />
                        Assets Übersicht
                    </span>
                    <Link to={createPageUrl('Assets')}>
                        <Badge variant="outline" className="cursor-pointer hover:bg-gray-100">
                            Alle anzeigen
                        </Badge>
                    </Link>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                        <div className="text-xs text-gray-600">Gesamt</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{stats.available}</div>
                        <div className="text-xs text-gray-600">Verfügbar</div>
                    </div>
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{stats.in_use}</div>
                        <div className="text-xs text-gray-600">Im Einsatz</div>
                    </div>
                    <div className="text-center p-3 bg-orange-50 rounded-lg">
                        <div className="text-2xl font-bold text-orange-600">{stats.maintenance}</div>
                        <div className="text-xs text-gray-600">Wartung</div>
                    </div>
                </div>

                {(stats.broken > 0 || stats.maintenanceOverdue > 0) && (
                    <div className="mt-4 space-y-2">
                        {stats.broken > 0 && (
                            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                                <AlertTriangle className="w-4 h-4" />
                                <span>{stats.broken} defekte Assets</span>
                            </div>
                        )}
                        {stats.maintenanceOverdue > 0 && (
                            <div className="flex items-center gap-2 text-sm text-orange-600 bg-orange-50 p-2 rounded">
                                <Wrench className="w-4 h-4" />
                                <span>{stats.maintenanceOverdue} überfällige Wartungen</span>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}