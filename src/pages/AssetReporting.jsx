import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../components/contexts/OrgContext';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart3, TrendingUp, Calendar, Filter } from 'lucide-react';
import AssetStatusWidget from '../components/assets/AssetStatusWidget';
import MaintenanceCostWidget from '../components/assets/MaintenanceCostWidget';
import UpcomingMaintenanceWidget from '../components/assets/UpcomingMaintenanceWidget';

export default function AssetReportingPage() {
    const { selectedOrgId } = useOrg();
    const [assetTypeFilter, setAssetTypeFilter] = useState('all');

    const { data: assets = [], isLoading } = useQuery({
        queryKey: ['assets-reporting', selectedOrgId, assetTypeFilter],
        queryFn: async () => {
            let query = { org_id: selectedOrgId };
            if (assetTypeFilter !== 'all') query.asset_type = assetTypeFilter;
            return await base44.entities.Asset.filter(query);
        },
        enabled: !!selectedOrgId
    });

    const { data: maintenanceRecords = [] } = useQuery({
        queryKey: ['maintenance-reporting', selectedOrgId],
        queryFn: async () => {
            return await base44.entities.AssetMaintenance.filter(
                { org_id: selectedOrgId },
                '-performed_at',
                500
            );
        },
        enabled: !!selectedOrgId
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Lade Reporting-Daten...</p>
                </div>
            </div>
        );
    }

    return (
        <FeatureGate requiredTier="pro" featureName="Asset-Reporting">
            <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                                <BarChart3 className="w-8 h-8 text-blue-600" />
                                Asset-Reporting
                            </h1>
                            <p className="text-gray-600 mt-1">
                                Umfassende Übersicht über Assets und Wartungen
                            </p>
                        </div>

                        {/* Filter */}
                        <Card className="w-64">
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-2 mb-2">
                                    <Filter className="w-4 h-4 text-gray-600" />
                                    <label className="text-sm font-medium text-gray-700">
                                        Asset-Typ
                                    </label>
                                </div>
                                <Select value={assetTypeFilter} onValueChange={setAssetTypeFilter}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Alle Typen</SelectItem>
                                        <SelectItem value="tool">Werkzeuge</SelectItem>
                                        <SelectItem value="equipment">Geräte</SelectItem>
                                        <SelectItem value="vehicle">Fahrzeuge</SelectItem>
                                        <SelectItem value="appliance">Elektrogeräte</SelectItem>
                                        <SelectItem value="other">Sonstiges</SelectItem>
                                    </SelectContent>
                                </Select>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">
                                Gesamt Assets
                            </CardTitle>
                            <BarChart3 className="w-4 h-4 text-gray-400" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-gray-900">{assets.length}</div>
                            <p className="text-xs text-gray-500 mt-1">
                                In der Organisation registriert
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">
                                Wartungen (gesamt)
                            </CardTitle>
                            <TrendingUp className="w-4 h-4 text-gray-400" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-gray-900">
                                {maintenanceRecords.length}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                Durchgeführte Wartungen
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">
                                Gesamtkosten
                            </CardTitle>
                            <TrendingUp className="w-4 h-4 text-gray-400" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-gray-900">
                                {maintenanceRecords
                                    .reduce((sum, m) => sum + (m.cost || 0), 0)
                                    .toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                Wartungskosten insgesamt
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Widgets */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <AssetStatusWidget assets={assets} />
                    <UpcomingMaintenanceWidget assets={assets} />
                </div>

                <div className="mb-6">
                    <MaintenanceCostWidget maintenanceRecords={maintenanceRecords} />
                </div>
            </div>
            </div>
        </FeatureGate>
    );
}