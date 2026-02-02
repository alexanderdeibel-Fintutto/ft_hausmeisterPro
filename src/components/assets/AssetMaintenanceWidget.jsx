import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../contexts/OrgContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Calendar, Wrench, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function AssetMaintenanceWidget() {
    const { selectedOrgId } = useOrg();

    const { data: assets = [], isLoading } = useQuery({
        queryKey: ['assets-maintenance', selectedOrgId],
        queryFn: async () => {
            const allAssets = await base44.entities.Asset.filter({ org_id: selectedOrgId });
            return allAssets.filter(a => a.next_maintenance_date);
        },
        enabled: !!selectedOrgId,
        refetchInterval: 60000 // Refresh every minute
    });

    const getMaintenanceStatus = (asset) => {
        if (!asset.next_maintenance_date) return null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const maintenanceDate = new Date(asset.next_maintenance_date);
        maintenanceDate.setHours(0, 0, 0, 0);

        const daysUntil = Math.ceil((maintenanceDate - today) / (1000 * 60 * 60 * 24));

        return {
            daysUntil,
            isOverdue: daysUntil < 0,
            isUrgent: daysUntil >= 0 && daysUntil <= 7,
            isUpcoming: daysUntil > 7 && daysUntil <= 30
        };
    };

    const categorizedAssets = assets.reduce((acc, asset) => {
        const status = getMaintenanceStatus(asset);
        if (!status) return acc;

        if (status.isOverdue) {
            acc.overdue.push({ ...asset, daysOverdue: Math.abs(status.daysUntil) });
        } else if (status.isUrgent) {
            acc.urgent.push({ ...asset, daysUntil: status.daysUntil });
        } else if (status.isUpcoming) {
            acc.upcoming.push({ ...asset, daysUntil: status.daysUntil });
        }

        return acc;
    }, { overdue: [], urgent: [], upcoming: [] });

    if (isLoading) {
        return (
            <Card>
                <CardContent className="p-6">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </CardContent>
            </Card>
        );
    }

    const totalAlerts = categorizedAssets.overdue.length + categorizedAssets.urgent.length;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                        <Wrench className="w-5 h-5" />
                        Wartungen
                    </span>
                    {totalAlerts > 0 && (
                        <Badge variant="destructive" className="animate-pulse">
                            {totalAlerts}
                        </Badge>
                    )}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Überfällige Wartungen */}
                {categorizedAssets.overdue.length > 0 && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-red-600 font-semibold">
                            <AlertTriangle className="w-4 h-4" />
                            <span>Überfällig ({categorizedAssets.overdue.length})</span>
                        </div>
                        {categorizedAssets.overdue.slice(0, 3).map(asset => (
                            <Link key={asset.id} to={createPageUrl('AssetDetail') + '?id=' + asset.id}>
                                <div className="p-3 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors cursor-pointer">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="font-medium text-gray-900">{asset.name}</div>
                                            <div className="text-sm text-red-600 font-semibold mt-1">
                                                {asset.daysOverdue} {asset.daysOverdue === 1 ? 'Tag' : 'Tage'} überfällig
                                            </div>
                                        </div>
                                        <ArrowRight className="w-4 h-4 text-gray-400 mt-1" />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Dringende Wartungen */}
                {categorizedAssets.urgent.length > 0 && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-orange-600 font-semibold">
                            <Calendar className="w-4 h-4" />
                            <span>Diese Woche ({categorizedAssets.urgent.length})</span>
                        </div>
                        {categorizedAssets.urgent.slice(0, 3).map(asset => (
                            <Link key={asset.id} to={createPageUrl('AssetDetail') + '?id=' + asset.id}>
                                <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors cursor-pointer">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="font-medium text-gray-900">{asset.name}</div>
                                            <div className="text-sm text-orange-600 mt-1">
                                                In {asset.daysUntil} {asset.daysUntil === 1 ? 'Tag' : 'Tagen'}
                                            </div>
                                        </div>
                                        <ArrowRight className="w-4 h-4 text-gray-400 mt-1" />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Bevorstehende Wartungen */}
                {categorizedAssets.upcoming.length > 0 && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-blue-600 font-semibold">
                            <Calendar className="w-4 h-4" />
                            <span>Demnächst ({categorizedAssets.upcoming.length})</span>
                        </div>
                        {categorizedAssets.upcoming.slice(0, 2).map(asset => (
                            <Link key={asset.id} to={createPageUrl('AssetDetail') + '?id=' + asset.id}>
                                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="font-medium text-gray-900">{asset.name}</div>
                                            <div className="text-sm text-blue-600 mt-1">
                                                In {asset.daysUntil} Tagen
                                            </div>
                                        </div>
                                        <ArrowRight className="w-4 h-4 text-gray-400 mt-1" />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Keine Wartungen */}
                {totalAlerts === 0 && categorizedAssets.upcoming.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                        <Wrench className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p className="text-sm">Keine anstehenden Wartungen</p>
                    </div>
                )}

                {/* Alle anzeigen Button */}
                <Link to={createPageUrl('Assets')}>
                    <Button variant="outline" className="w-full">
                        Alle Assets anzeigen
                    </Button>
                </Link>
            </CardContent>
        </Card>
    );
}