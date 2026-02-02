import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../components/contexts/OrgContext';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ClipboardList, QrCode, Download, Play, Square, AlertCircle } from 'lucide-react';
import InventoryScanner from '../components/assets/InventoryScanner';
import InventoryList from '../components/assets/InventoryList';
import QuickEditDialog from '../components/assets/QuickEditDialog';
import { toast } from 'sonner';

export default function AssetInventoryPage() {
    const { selectedOrgId } = useOrg();
    const [isInventoryActive, setIsInventoryActive] = useState(false);
    const [scannedAssets, setScannedAssets] = useState([]);
    const [showScanner, setShowScanner] = useState(false);
    const [editingAsset, setEditingAsset] = useState(null);
    const [inventoryStartTime, setInventoryStartTime] = useState(null);

    const { data: allAssets = [], isLoading } = useQuery({
        queryKey: ['assets', selectedOrgId],
        queryFn: async () => {
            return await base44.entities.Asset.filter({ org_id: selectedOrgId });
        },
        enabled: !!selectedOrgId
    });

    const startInventory = () => {
        setIsInventoryActive(true);
        setScannedAssets([]);
        setInventoryStartTime(new Date().toISOString());
        setShowScanner(true);
        toast.success('Inventur gestartet');
    };

    const endInventory = () => {
        setIsInventoryActive(false);
        setShowScanner(false);
        toast.success('Inventur beendet');
    };

    const handleAssetScanned = (asset) => {
        // Check if already scanned
        const alreadyScanned = scannedAssets.find(a => a.id === asset.id);
        if (alreadyScanned) {
            toast.warning('Asset bereits gescannt');
            return;
        }

        const scannedAsset = {
            ...asset,
            scanned_at: new Date().toISOString(),
            changes: []
        };

        setScannedAssets(prev => [...prev, scannedAsset]);
        toast.success(`${asset.name} gescannt`);
    };

    const handleAssetUpdate = (assetId, updates) => {
        setScannedAssets(prev => prev.map(asset => {
            if (asset.id === assetId) {
                return {
                    ...asset,
                    ...updates,
                    changes: [
                        ...asset.changes,
                        {
                            timestamp: new Date().toISOString(),
                            updates
                        }
                    ]
                };
            }
            return asset;
        }));
        toast.success('Änderungen gespeichert');
    };

    const exportInventory = () => {
        const inventoryData = {
            started_at: inventoryStartTime,
            ended_at: new Date().toISOString(),
            total_assets: allAssets.length,
            scanned_count: scannedAssets.length,
            missing_count: allAssets.length - scannedAssets.length,
            scanned_assets: scannedAssets,
            missing_assets: allAssets.filter(
                asset => !scannedAssets.find(s => s.id === asset.id)
            )
        };

        const blob = new Blob([JSON.stringify(inventoryData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `inventur_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        toast.success('Inventur exportiert');
    };

    const missingAssets = allAssets.filter(
        asset => !scannedAssets.find(s => s.id === asset.id)
    );

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Lade Assets...</p>
                </div>
            </div>
        );
    }

    return (
        <FeatureGate requiredTier="pro" featureName="Asset-Inventur">
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                                <ClipboardList className="w-8 h-8 text-blue-600" />
                                Asset-Inventur
                            </h1>
                            <p className="text-gray-600 mt-1">
                                Vollständige Bestandsaufnahme per QR-Code-Scan
                            </p>
                        </div>

                        <div className="flex gap-2">
                            {isInventoryActive ? (
                                <>
                                    <Button onClick={() => setShowScanner(true)} variant="outline">
                                        <QrCode className="w-4 h-4 mr-2" />
                                        Scannen
                                    </Button>
                                    <Button onClick={exportInventory} variant="outline">
                                        <Download className="w-4 h-4 mr-2" />
                                        Export
                                    </Button>
                                    <Button onClick={endInventory} className="bg-red-600 hover:bg-red-700">
                                        <Square className="w-4 h-4 mr-2" />
                                        Inventur beenden
                                    </Button>
                                </>
                            ) : (
                                <Button onClick={startInventory} className="bg-blue-600 hover:bg-blue-700">
                                    <Play className="w-4 h-4 mr-2" />
                                    Inventur starten
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Status Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-sm text-gray-600 mb-1">Gesamt Assets</div>
                            <div className="text-3xl font-bold text-gray-900">{allAssets.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-sm text-gray-600 mb-1">Gescannt</div>
                            <div className="text-3xl font-bold text-green-600">{scannedAssets.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-sm text-gray-600 mb-1">Fehlend</div>
                            <div className="text-3xl font-bold text-red-600">{missingAssets.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-sm text-gray-600 mb-1">Fortschritt</div>
                            <div className="text-3xl font-bold text-blue-600">
                                {allAssets.length > 0 
                                    ? Math.round((scannedAssets.length / allAssets.length) * 100)
                                    : 0
                                }%
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {!isInventoryActive ? (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <ClipboardList className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                Keine aktive Inventur
                            </h3>
                            <p className="text-gray-600 mb-6">
                                Starten Sie eine neue Inventur, um Assets zu scannen und zu überprüfen.
                            </p>
                            <Button onClick={startInventory} className="bg-blue-600 hover:bg-blue-700">
                                <Play className="w-4 h-4 mr-2" />
                                Inventur starten
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Scanned Assets */}
                        <InventoryList
                            title="Gescannte Assets"
                            assets={scannedAssets}
                            onEdit={setEditingAsset}
                            type="scanned"
                        />

                        {/* Missing Assets */}
                        <InventoryList
                            title="Fehlende Assets"
                            assets={missingAssets}
                            onEdit={null}
                            type="missing"
                        />
                    </div>
                )}

                {/* Scanner Dialog */}
                {showScanner && (
                    <InventoryScanner
                        open={showScanner}
                        onClose={() => setShowScanner(false)}
                        onAssetScanned={handleAssetScanned}
                        allAssets={allAssets}
                    />
                )}

                {/* Quick Edit Dialog */}
                {editingAsset && (
                    <QuickEditDialog
                        asset={editingAsset}
                        open={!!editingAsset}
                        onClose={() => setEditingAsset(null)}
                        onSave={handleAssetUpdate}
                    />
                )}
                </div>
            </div>
        </FeatureGate>
    );
}