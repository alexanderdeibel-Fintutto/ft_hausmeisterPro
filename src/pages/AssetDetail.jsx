import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../components/contexts/OrgContext';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { useEnhancedOfflineAssets } from '../components/hooks/useEnhancedOfflineAssets';
import { useAssetPermissions } from '../components/hooks/useAssetPermissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Edit, Trash2, Wrench, History, FileText, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';
import AssetMaintenanceHistory from '../components/assets/AssetMaintenanceHistory';
import AssetAssignmentHistory from '../components/assets/AssetAssignmentHistory';
import AssetInfoCard from '../components/assets/AssetInfoCard';
import AssetHistoryTimeline from '../components/assets/AssetHistoryTimeline';
import AssetLocationTracker from '../components/assets/AssetLocationTracker';
import EditAssetDialog from '../components/assets/EditAssetDialog';
import MaintenanceDialog from '../components/assets/MaintenanceDialog';
import AssignAssetDialog from '../components/assets/AssignAssetDialog';
import QRCodeGenerator from '../components/assets/QRCodeGenerator';
import MaintenanceScheduleManager from '../components/assets/MaintenanceScheduleManager';

export default function AssetDetailPage() {
    const { selectedOrgId } = useOrg();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { isOnline, getCachedData, cacheAllData } = useEnhancedOfflineAssets(selectedOrgId);
    const { canEditAssets, canDeleteAssets, canAssignAssets, canCreateMaintenance } = useAssetPermissions();
    const [showEdit, setShowEdit] = useState(false);
    const [showMaintenance, setShowMaintenance] = useState(false);
    const [showAssign, setShowAssign] = useState(false);
    
    const urlParams = new URLSearchParams(window.location.search);
    const assetId = urlParams.get('id');

    const { data: asset, isLoading } = useQuery({
        queryKey: ['asset', assetId],
        queryFn: async () => {
            const data = await base44.entities.Asset.get(assetId);
            // Cache for offline
            const cachedAssets = getCachedData('assets');
            const updated = cachedAssets.map(a => a.id === assetId ? data : a);
            if (!updated.find(a => a.id === assetId)) updated.push(data);
            cacheAllData(updated, null, null);
            return data;
        },
        enabled: !!assetId && isOnline,
        initialData: () => {
            if (!isOnline) {
                return getCachedData('assets').find(a => a.id === assetId);
            }
            return undefined;
        }
    });

    const deleteMutation = useMutation({
        mutationFn: () => base44.entities.Asset.delete(assetId),
        onSuccess: () => {
            toast.success('Asset gelöscht');
            navigate(createPageUrl('Assets'));
        }
    });

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Asset wird geladen...</p>
                </div>
            </div>
        );
    }

    if (!asset) {
        return (
            <div className="min-h-screen bg-gray-50 p-8">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Asset nicht gefunden</h2>
                    <Link to={createPageUrl('Assets')}>
                        <Button>Zurück zur Übersicht</Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <FeatureGate requiredTier="starter" featureName="Asset-Details">
            <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <Link to={createPageUrl('Assets')}>
                            <Button variant="outline" size="icon">
                                <ArrowLeft className="w-4 h-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{asset.name}</h1>
                            <p className="text-gray-600">{asset.manufacturer} {asset.model}</p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        {asset.status !== 'retired' && canEditAssets && (
                            <Button 
                                variant="outline" 
                                className="border-orange-600 text-orange-600 hover:bg-orange-50"
                                onClick={() => navigate(createPageUrl('AssetDisposal') + `?assetId=${asset.id}&assetName=${encodeURIComponent(asset.name)}`)}
                            >
                                Aussondern
                            </Button>
                        )}
                        <Button 
                            variant="outline" 
                            onClick={() => setShowEdit(true)}
                            disabled={!canEditAssets}
                        >
                            <Edit className="w-4 h-4 mr-2" />
                            Bearbeiten
                        </Button>
                        <Button 
                            variant="outline" 
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => {
                                if (confirm('Asset wirklich löschen?')) {
                                    deleteMutation.mutate();
                                }
                            }}
                            disabled={!canDeleteAssets}
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                    <Button 
                        onClick={() => setShowMaintenance(true)}
                        className="bg-blue-600 hover:bg-blue-700"
                        disabled={!canCreateMaintenance}
                    >
                        <Wrench className="w-4 h-4 mr-2" />
                        Wartung durchführen
                    </Button>
                    <Button 
                        variant="outline"
                        onClick={() => setShowAssign(true)}
                        disabled={!canAssignAssets || asset.status === 'in_use'}
                    >
                        <User className="w-4 h-4 mr-2" />
                        Zuweisen
                    </Button>
                    <Button variant="outline">
                        <FileText className="w-4 h-4 mr-2" />
                        Dokument hochladen
                    </Button>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1 space-y-6">
                        <AssetInfoCard asset={asset} />
                        <AssetLocationTracker asset={asset} />
                        <MaintenanceScheduleManager asset={asset} />
                        <QRCodeGenerator asset={asset} />
                    </div>

                    <div className="lg:col-span-2">
                        <Tabs defaultValue="maintenance" className="space-y-4">
                            <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="maintenance">
                                    <Wrench className="w-4 h-4 mr-2" />
                                    Wartung
                                </TabsTrigger>
                                <TabsTrigger value="assignments">
                                    <User className="w-4 h-4 mr-2" />
                                    Zuweisungen
                                </TabsTrigger>
                                <TabsTrigger value="history">
                                    <History className="w-4 h-4 mr-2" />
                                    Verlauf
                                </TabsTrigger>
                                <TabsTrigger value="documents">
                                    <FileText className="w-4 h-4 mr-2" />
                                    Dokumente
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="maintenance">
                                <AssetMaintenanceHistory assetId={assetId} />
                            </TabsContent>

                            <TabsContent value="assignments">
                                <AssetAssignmentHistory assetId={assetId} />
                            </TabsContent>

                            <TabsContent value="history">
                                <AssetHistoryTimeline assetId={assetId} orgId={selectedOrgId} />
                            </TabsContent>

                            <TabsContent value="documents">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Dokumente</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-gray-600 text-center py-8">
                                            Noch keine Dokumente hochgeladen
                                        </p>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>

                <EditAssetDialog
                    asset={asset}
                    open={showEdit}
                    onClose={() => setShowEdit(false)}
                />

                <MaintenanceDialog
                    asset={asset}
                    open={showMaintenance}
                    onClose={() => setShowMaintenance(false)}
                />

                <AssignAssetDialog
                    asset={asset}
                    open={showAssign}
                    onClose={() => setShowAssign(false)}
                />
            </div>
            </div>
        </FeatureGate>
    );
}