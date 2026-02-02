import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../components/contexts/OrgContext';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { BarChart3, TrendingUp, Wrench, Calendar } from 'lucide-react';
import AssetStatusChart from '../components/assets/analytics/AssetStatusChart';
import MaintenanceCostChart from '../components/assets/analytics/MaintenanceCostChart';
import AssetUtilizationChart from '../components/assets/analytics/AssetUtilizationChart';
import UpcomingMaintenanceList from '../components/assets/analytics/UpcomingMaintenanceList';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';

export default function AssetAnalytics() {
    const { selectedOrgId } = useOrg();
    const [dateFrom, setDateFrom] = useState(format(subMonths(new Date(), 6), 'yyyy-MM-dd'));
    const [dateTo, setDateTo] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [assetTypeFilter, setAssetTypeFilter] = useState('all');

    const { data: assets = [], isLoading: assetsLoading } = useQuery({
        queryKey: ['assets', selectedOrgId],
        queryFn: () => base44.entities.Asset.filter({ org_id: selectedOrgId }),
        enabled: !!selectedOrgId
    });

    const { data: maintenance = [], isLoading: maintenanceLoading } = useQuery({
        queryKey: ['maintenance', selectedOrgId],
        queryFn: () => base44.entities.AssetMaintenance.filter({ org_id: selectedOrgId }),
        enabled: !!selectedOrgId
    });

    // Filter assets by type
    const filteredAssets = useMemo(() => {
        if (assetTypeFilter === 'all') return assets;
        return assets.filter(a => a.asset_type === assetTypeFilter);
    }, [assets, assetTypeFilter]);

    // Filter maintenance by date range and asset type
    const filteredMaintenance = useMemo(() => {
        return maintenance.filter(m => {
            const performedAt = new Date(m.performed_at);
            const inDateRange = performedAt >= new Date(dateFrom) && performedAt <= new Date(dateTo);
            
            if (assetTypeFilter === 'all') return inDateRange;
            
            const asset = assets.find(a => a.id === m.asset_id);
            return inDateRange && asset?.asset_type === assetTypeFilter;
        });
    }, [maintenance, dateFrom, dateTo, assetTypeFilter, assets]);

    // Calculate key metrics
    const totalAssets = filteredAssets.length;
    const totalMaintenanceCost = filteredMaintenance.reduce((sum, m) => sum + (m.cost || 0), 0);
    const avgMaintenanceCost = totalMaintenanceCost / (filteredMaintenance.length || 1);
    const assetsInUse = filteredAssets.filter(a => a.status === 'in_use').length;
    const utilizationRate = totalAssets > 0 ? ((assetsInUse / totalAssets) * 100).toFixed(1) : 0;

    const resetFilters = () => {
        setDateFrom(format(subMonths(new Date(), 6), 'yyyy-MM-dd'));
        setDateTo(format(new Date(), 'yyyy-MM-dd'));
        setAssetTypeFilter('all');
    };

    const isLoading = assetsLoading || maintenanceLoading;

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-gray-600">Lade Analytics...</div>
            </div>
        );
    }

    return (
        <FeatureGate requiredTier="pro" featureName="Asset-Analysen">
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Asset Analytics</h1>
                    <p className="text-gray-600 mt-1">Übersicht über Asset-Nutzung und Wartungskosten</p>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Filter</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="space-y-2">
                                <Label>Von Datum</Label>
                                <Input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Bis Datum</Label>
                                <Input
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Asset-Typ</Label>
                                <Select value={assetTypeFilter} onValueChange={setAssetTypeFilter}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Alle Typen</SelectItem>
                                        <SelectItem value="tool">Werkzeug</SelectItem>
                                        <SelectItem value="equipment">Gerät</SelectItem>
                                        <SelectItem value="vehicle">Fahrzeug</SelectItem>
                                        <SelectItem value="appliance">Maschine</SelectItem>
                                        <SelectItem value="other">Sonstiges</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-end">
                                <Button variant="outline" onClick={resetFilters} className="w-full">
                                    Filter zurücksetzen
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Gesamt Assets</CardTitle>
                            <BarChart3 className="w-4 h-4 text-gray-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalAssets}</div>
                            <p className="text-xs text-gray-600 mt-1">
                                {assetsInUse} im Einsatz
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Auslastung</CardTitle>
                            <TrendingUp className="w-4 h-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{utilizationRate}%</div>
                            <p className="text-xs text-gray-600 mt-1">
                                Durchschnittliche Nutzung
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Wartungskosten</CardTitle>
                            <Wrench className="w-4 h-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">€{totalMaintenanceCost.toFixed(0)}</div>
                            <p className="text-xs text-gray-600 mt-1">
                                Gesamt im Zeitraum
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Ø Wartung</CardTitle>
                            <Calendar className="w-4 h-4 text-purple-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">€{avgMaintenanceCost.toFixed(0)}</div>
                            <p className="text-xs text-gray-600 mt-1">
                                Pro Wartungsvorgang
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <AssetStatusChart assets={filteredAssets} />
                    <AssetUtilizationChart assets={filteredAssets} />
                </div>

                <MaintenanceCostChart 
                    maintenance={filteredMaintenance} 
                    dateFrom={dateFrom}
                    dateTo={dateTo}
                />

                <UpcomingMaintenanceList assets={filteredAssets} />
                </div>
            </div>
        </FeatureGate>
    );
}