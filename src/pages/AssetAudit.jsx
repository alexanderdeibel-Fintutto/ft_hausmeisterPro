import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../components/contexts/OrgContext';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, QrCode, CheckCircle2, XCircle, AlertCircle, Play, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import AssetQRScanner from '../components/assets/AssetQRScanner';

export default function AssetAuditPage() {
    const navigate = useNavigate();
    const { selectedOrgId } = useOrg();
    const queryClient = useQueryClient();
    const urlParams = new URLSearchParams(window.location.search);
    const auditId = urlParams.get('auditId');

    const [showScanner, setShowScanner] = useState(false);
    const [verifiedAssets, setVerifiedAssets] = useState([]);

    const { data: audit, isLoading } = useQuery({
        queryKey: ['asset-audit', auditId],
        queryFn: () => base44.entities.AssetAudit.filter({ id: auditId }).then(r => r[0]),
        enabled: !!auditId
    });

    const { data: expectedAssets = [] } = useQuery({
        queryKey: ['audit-expected-assets', selectedOrgId, audit],
        queryFn: async () => {
            if (!audit) return [];
            if (audit.expected_asset_ids && audit.expected_asset_ids.length > 0) {
                const assets = await Promise.all(
                    audit.expected_asset_ids.map(id => 
                        base44.entities.Asset.filter({ id }).then(r => r[0])
                    )
                );
                return assets.filter(Boolean);
            }
            // Load all assets for location if specified
            let query = { org_id: selectedOrgId };
            if (audit.location_filter) {
                query.current_location = audit.location_filter;
            }
            if (audit.building_id) {
                query.building_id = audit.building_id;
            }
            return base44.entities.Asset.filter(query);
        },
        enabled: !!audit && !!selectedOrgId
    });

    const startAuditMutation = useMutation({
        mutationFn: async () => {
            const user = await base44.auth.me();
            return base44.entities.AssetAudit.update(auditId, {
                status: 'in_progress',
                started_at: new Date().toISOString(),
                conducted_by: user.id
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['asset-audit']);
            toast.success('Prüfung gestartet');
        }
    });

    const completeAuditMutation = useMutation({
        mutationFn: async () => {
            const expectedIds = expectedAssets.map(a => a.id);
            const missingIds = expectedIds.filter(id => !verifiedAssets.includes(id));
            const unexpectedIds = verifiedAssets.filter(id => !expectedIds.includes(id));

            return base44.entities.AssetAudit.update(auditId, {
                status: 'completed',
                completed_at: new Date().toISOString(),
                verified_asset_ids: verifiedAssets,
                missing_asset_ids: missingIds,
                unexpected_asset_ids: unexpectedIds,
                discrepancy_count: missingIds.length + unexpectedIds.length
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['asset-audit']);
            toast.success('Prüfung abgeschlossen');
            navigate(-1);
        }
    });

    const handleAssetScanned = (asset) => {
        if (!verifiedAssets.includes(asset.id)) {
            setVerifiedAssets([...verifiedAssets, asset.id]);
            toast.success(`${asset.name} verifiziert`);
        } else {
            toast.info(`${asset.name} bereits erfasst`);
        }
        setShowScanner(false);
    };

    const handleManualVerify = (assetId) => {
        if (!verifiedAssets.includes(assetId)) {
            setVerifiedAssets([...verifiedAssets, assetId]);
            toast.success('Asset verifiziert');
        }
    };

    useEffect(() => {
        if (audit?.verified_asset_ids) {
            setVerifiedAssets(audit.verified_asset_ids);
        }
    }, [audit]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-400">Prüfung wird geladen...</p>
                </div>
            </div>
        );
    }

    const expectedIds = expectedAssets.map(a => a.id);
    const missingAssets = expectedAssets.filter(a => !verifiedAssets.includes(a.id));
    const completionRate = expectedAssets.length > 0 
        ? Math.round((verifiedAssets.length / expectedAssets.length) * 100) 
        : 0;

    return (
        <FeatureGate requiredTier="pro" featureName="Asset-Prüfung">
            <div className="min-h-screen bg-gray-900">
                <HausmeisterHeader title="Asset-Prüfung" />
            
            <div className="p-4 pb-24">
                <Button
                    variant="ghost"
                    onClick={() => navigate(-1)}
                    className="mb-4 text-white"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Zurück
                </Button>

                {/* Audit Info */}
                <Card className="bg-gray-800 border-gray-700 mb-4">
                    <CardHeader>
                        <CardTitle className="text-white">{audit?.audit_name}</CardTitle>
                        <div className="flex items-center gap-2 mt-2">
                            <Badge className={
                                audit?.status === 'completed' ? 'bg-green-600' :
                                audit?.status === 'in_progress' ? 'bg-blue-600' :
                                'bg-gray-600'
                            }>
                                {audit?.status === 'completed' ? 'Abgeschlossen' :
                                 audit?.status === 'in_progress' ? 'In Bearbeitung' :
                                 'Geplant'}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Fortschritt</span>
                                <span className="text-white font-semibold">
                                    {verifiedAssets.length} / {expectedAssets.length} ({completionRate}%)
                                </span>
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-2">
                                <div 
                                    className="bg-blue-600 h-2 rounded-full transition-all"
                                    style={{ width: `${completionRate}%` }}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Actions */}
                {audit?.status === 'planned' && (
                    <Button
                        onClick={() => startAuditMutation.mutate()}
                        className="w-full mb-4 bg-blue-600 hover:bg-blue-700"
                        disabled={startAuditMutation.isPending}
                    >
                        <Play className="w-4 h-4 mr-2" />
                        Prüfung starten
                    </Button>
                )}

                {audit?.status === 'in_progress' && (
                    <div className="space-y-2 mb-4">
                        <Button
                            onClick={() => setShowScanner(true)}
                            className="w-full bg-blue-600 hover:bg-blue-700"
                        >
                            <QrCode className="w-4 h-4 mr-2" />
                            QR-Code scannen
                        </Button>
                        <Button
                            onClick={() => completeAuditMutation.mutate()}
                            className="w-full bg-green-600 hover:bg-green-700"
                            disabled={completeAuditMutation.isPending || verifiedAssets.length === 0}
                        >
                            <CheckCheck className="w-4 h-4 mr-2" />
                            Prüfung abschließen
                        </Button>
                    </div>
                )}

                {/* Asset List */}
                <div className="space-y-2">
                    <h3 className="text-white font-semibold mb-2">Assets ({expectedAssets.length})</h3>
                    {expectedAssets.map(asset => {
                        const isVerified = verifiedAssets.includes(asset.id);
                        return (
                            <Card 
                                key={asset.id} 
                                className={`border-gray-700 ${
                                    isVerified ? 'bg-green-900/20' : 'bg-gray-800'
                                }`}
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                {isVerified ? (
                                                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                                                ) : (
                                                    <XCircle className="w-5 h-5 text-gray-500" />
                                                )}
                                                <div>
                                                    <p className="text-white font-medium">{asset.name}</p>
                                                    <p className="text-xs text-gray-400">
                                                        {asset.serial_number || 'Keine SN'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        {!isVerified && audit?.status === 'in_progress' && (
                                            <Button
                                                size="sm"
                                                onClick={() => handleManualVerify(asset.id)}
                                                className="bg-blue-600 hover:bg-blue-700"
                                            >
                                                Verifizieren
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Missing Assets Warning */}
                {audit?.status === 'completed' && missingAssets.length > 0 && (
                    <Card className="bg-orange-900/20 border-orange-700 mt-4">
                        <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-orange-500 mt-0.5" />
                                <div>
                                    <p className="text-orange-200 font-medium">
                                        {missingAssets.length} Asset(s) fehlen
                                    </p>
                                    <ul className="text-sm text-orange-300 mt-2 space-y-1">
                                        {missingAssets.slice(0, 5).map(asset => (
                                            <li key={asset.id}>• {asset.name}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <AssetQRScanner
                    open={showScanner}
                    onClose={() => setShowScanner(false)}
                    onAssetFound={handleAssetScanned}
                />
            </div>
            </div>
        </FeatureGate>
    );
}