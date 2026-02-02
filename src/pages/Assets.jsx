import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../components/contexts/OrgContext';
import FeatureGate from '../components/hausmeister/FeatureGate';
import MietrechtChatWidget from '../components/hausmeister/MietrechtChatWidget';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Wrench, Car, Hammer, Box, AlertCircle, Calendar as CalendarIcon, QrCode, ClipboardList, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import AssetCard from '../components/assets/AssetCard';
import CreateAssetDialog from '../components/assets/CreateAssetDialog';
import MaintenanceCalendar from '../components/assets/MaintenanceCalendar';
import AssetQRScanner from '../components/assets/AssetQRScanner';
import { useOfflineAssets } from '../components/hooks/useOfflineAssets';
import { useEnhancedOfflineAssets } from '../components/hooks/useEnhancedOfflineAssets';
import { useAssetPermissions } from '../components/hooks/useAssetPermissions';

export default function AssetsPage() {
    const { selectedOrgId } = useOrg();
    const { isOnline, pendingCount, cacheAssets, getCachedAssets, triggerSync } = useOfflineAssets(selectedOrgId);
    const { cacheAllData, getCachedData } = useEnhancedOfflineAssets(selectedOrgId);
    const { canCreateAssets, canEditAssets, canDeleteAssets } = useAssetPermissions();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [customFieldFilters, setCustomFieldFilters] = useState({});
    const [showCreate, setShowCreate] = useState(false);
    const [showScanner, setShowScanner] = useState(false);

    const { data: customFields = [] } = useQuery({
        queryKey: ['asset-custom-fields-searchable', selectedOrgId],
        queryFn: () => base44.entities.AssetCustomField.filter({ 
            org_id: selectedOrgId, 
            is_active: true,
            searchable: true
        }, 'order'),
        enabled: !!selectedOrgId
    });

    const { data: assets = [], isLoading } = useQuery({
        queryKey: ['assets', selectedOrgId, statusFilter, typeFilter],
        queryFn: async () => {
            if (!isOnline) {
                // Return cached data when offline
                const cached = getCachedData('assets');
                return cached.length > 0 ? cached : getCachedAssets();
            }
            let query = { org_id: selectedOrgId };
            if (statusFilter !== 'all') query.status = statusFilter;
            if (typeFilter !== 'all') query.asset_type = typeFilter;
            const data = await base44.entities.Asset.filter(query, '-updated_date');
            // Cache for offline use (both systems)
            cacheAssets(data);
            cacheAllData(data, null, null);
            return data;
        },
        enabled: !!selectedOrgId,
        staleTime: isOnline ? 60000 : Infinity, // Don't refetch when offline
        cacheTime: Infinity // Keep cached forever
    });

    const filteredAssets = assets.filter(asset => {
        // Text search
        const matchesSearch = asset.name.toLowerCase().includes(search.toLowerCase()) ||
            asset.serial_number?.toLowerCase().includes(search.toLowerCase());
        
        // Custom field filters
        const matchesCustomFields = Object.entries(customFieldFilters).every(([fieldName, filterValue]) => {
            if (!filterValue || filterValue === 'all') return true;
            const assetValue = asset.custom_fields?.[fieldName];
            return assetValue === filterValue;
        });
        
        return matchesSearch && matchesCustomFields;
    });

    const stats = {
        total: assets.length,
        available: assets.filter(a => a.status === 'available').length,
        in_use: assets.filter(a => a.status === 'in_use').length,
        maintenance: assets.filter(a => a.status === 'maintenance').length,
        broken: assets.filter(a => a.status === 'broken').length
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Assets werden geladen...</p>
                </div>
            </div>
        );
    }

    return (
        <FeatureGate requiredTier="starter" featureName="Asset-Verwaltung">
            <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Asset Management</h1>
                        <p className="text-gray-600 mt-1">
                            Werkzeuge, Geräte und Fahrzeuge verwalten
                            {!isOnline && <span className="text-orange-600 ml-2">(Offline-Modus)</span>}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {pendingCount > 0 && (
                            <Button onClick={triggerSync} variant="outline" className="text-orange-600">
                                <AlertCircle className="w-4 h-4 mr-2" />
                                {pendingCount} zur Sync
                            </Button>
                        )}
                        <Link to={createPageUrl('AssetCustomFields')}>
                            <Button variant="outline">
                                <Settings className="w-4 h-4 mr-2" />
                                Felder
                            </Button>
                        </Link>
                        <Link to={createPageUrl('AssetInventory')}>
                            <Button variant="outline">
                                <ClipboardList className="w-4 h-4 mr-2" />
                                Inventur
                            </Button>
                        </Link>
                        <Button onClick={() => setShowScanner(true)} variant="outline">
                            <QrCode className="w-4 h-4 mr-2" />
                            QR-Code scannen
                        </Button>
                        <Button 
                            onClick={() => setShowCreate(true)} 
                            className="bg-blue-600 hover:bg-blue-700" 
                            disabled={!isOnline || !canCreateAssets}
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Asset hinzufügen
                        </Button>
                    </div>
                </div>

                <Tabs defaultValue="list" className="mb-6">
                    <TabsList>
                        <TabsTrigger value="list">
                            <Box className="w-4 h-4 mr-2" />
                            Liste
                        </TabsTrigger>
                        <TabsTrigger value="calendar">
                            <CalendarIcon className="w-4 h-4 mr-2" />
                            Wartungskalender
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="list" className="space-y-6 mt-6">
                        {/* Stats */}
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                            <Card className="p-4 text-center">
                                <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                                <div className="text-xs text-gray-600 mt-1">Gesamt</div>
                            </Card>
                            <Card className="p-4 text-center">
                                <div className="text-2xl font-bold text-green-600">{stats.available}</div>
                                <div className="text-xs text-gray-600 mt-1">Verfügbar</div>
                            </Card>
                            <Card className="p-4 text-center">
                                <div className="text-2xl font-bold text-blue-600">{stats.in_use}</div>
                                <div className="text-xs text-gray-600 mt-1">Im Einsatz</div>
                            </Card>
                            <Card className="p-4 text-center">
                                <div className="text-2xl font-bold text-orange-600">{stats.maintenance}</div>
                                <div className="text-xs text-gray-600 mt-1">Wartung</div>
                            </Card>
                            <Card className="p-4 text-center">
                                <div className="text-2xl font-bold text-red-600">{stats.broken}</div>
                                <div className="text-xs text-gray-600 mt-1">Defekt</div>
                            </Card>
                        </div>

                        {/* Filters */}
                        <Card className="p-4">
                            <div className="flex flex-col gap-4">
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <div className="flex-1 relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <Input
                                            placeholder="Asset suchen..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                                        <SelectTrigger className="w-full sm:w-40">
                                            <SelectValue placeholder="Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Alle Status</SelectItem>
                                            <SelectItem value="available">Verfügbar</SelectItem>
                                            <SelectItem value="in_use">Im Einsatz</SelectItem>
                                            <SelectItem value="maintenance">Wartung</SelectItem>
                                            <SelectItem value="broken">Defekt</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                                        <SelectTrigger className="w-full sm:w-40">
                                            <SelectValue placeholder="Typ" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Alle Typen</SelectItem>
                                            <SelectItem value="tool">Werkzeug</SelectItem>
                                            <SelectItem value="equipment">Gerät</SelectItem>
                                            <SelectItem value="vehicle">Fahrzeug</SelectItem>
                                            <SelectItem value="appliance">Anlage</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Custom Field Filters */}
                                {customFields.length > 0 && (
                                    <div className="flex flex-wrap gap-3 pt-3 border-t">
                                        {customFields.map(field => {
                                            if (field.field_type === 'select') {
                                                return (
                                                    <Select
                                                        key={field.id}
                                                        value={customFieldFilters[field.field_name] || 'all'}
                                                        onValueChange={(value) => 
                                                            setCustomFieldFilters({
                                                                ...customFieldFilters,
                                                                [field.field_name]: value
                                                            })
                                                        }
                                                    >
                                                        <SelectTrigger className="w-40">
                                                            <SelectValue placeholder={field.display_name} />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="all">Alle {field.display_name}</SelectItem>
                                                            {field.options?.map(option => (
                                                                <SelectItem key={option} value={option}>
                                                                    {option}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                );
                                            }
                                            return null;
                                        })}
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Asset List */}
                        {filteredAssets.length === 0 ? (
                            <Card className="p-12 text-center">
                                <Box className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Keine Assets gefunden</h3>
                                <p className="text-gray-600 mb-4">
                                    {search ? 'Versuchen Sie einen anderen Suchbegriff' : 'Beginnen Sie mit dem Hinzufügen Ihres ersten Assets'}
                                </p>
                                {!search && (
                                    <Button onClick={() => setShowCreate(true)}>
                                        <Plus className="w-4 h-4 mr-2" />
                                        Asset hinzufügen
                                    </Button>
                                )}
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {filteredAssets.map(asset => (
                                    <AssetCard key={asset.id} asset={asset} />
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="calendar">
                        <MaintenanceCalendar />
                    </TabsContent>
                </Tabs>

                <CreateAssetDialog
                    open={showCreate}
                    onClose={() => setShowCreate(false)}
                />
                
                <AssetQRScanner
                    open={showScanner}
                    onClose={() => setShowScanner(false)}
                />
            </div>
            <MietrechtChatWidget />
            </div>
        </FeatureGate>
    );
}