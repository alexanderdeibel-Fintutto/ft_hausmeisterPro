import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../components/contexts/OrgContext';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Play } from 'lucide-react';
import { toast } from 'sonner';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';

export default function MobileInventoryCheckPage() {
    const navigate = useNavigate();
    const { selectedOrgId } = useOrg();
    const queryClient = useQueryClient();

    const [showCreateAudit, setShowCreateAudit] = useState(false);
    const [newAudit, setNewAudit] = useState({
        audit_name: '',
        audit_type: 'full_inventory',
        location_filter: ''
    });

    const { data: audits = [], isLoading } = useQuery({
        queryKey: ['asset-audits', selectedOrgId],
        queryFn: () => base44.entities.AssetAudit.filter({ org_id: selectedOrgId }, '-created_date'),
        enabled: !!selectedOrgId
    });

    const { data: assets = [] } = useQuery({
        queryKey: ['assets', selectedOrgId],
        queryFn: () => base44.entities.Asset.filter({ org_id: selectedOrgId }),
        enabled: !!selectedOrgId
    });

    const createAuditMutation = useMutation({
        mutationFn: async (data) => {
            const user = await base44.auth.me();
            
            // Get expected assets based on filter
            let expectedAssets = assets;
            if (data.location_filter) {
                expectedAssets = assets.filter(a => 
                    a.current_location?.toLowerCase().includes(data.location_filter.toLowerCase())
                );
            }

            return base44.entities.AssetAudit.create({
                org_id: selectedOrgId,
                ...data,
                scheduled_date: new Date().toISOString().split('T')[0],
                status: 'planned',
                expected_asset_ids: expectedAssets.map(a => a.id),
                conducted_by: user.id
            });
        },
        onSuccess: (audit) => {
            queryClient.invalidateQueries(['asset-audits']);
            toast.success('Prüfung erstellt');
            setShowCreateAudit(false);
            setNewAudit({ audit_name: '', audit_type: 'full_inventory', location_filter: '' });
            navigate(`/AssetAudit?auditId=${audit.id}`);
        },
        onError: (error) => {
            toast.error('Fehler beim Erstellen: ' + error.message);
        }
    });

    const locations = [...new Set(assets.map(a => a.current_location).filter(Boolean))];

    return (
        <FeatureGate requiredTier="starter" featureName="Inventurprüfung">
            <div className="min-h-screen bg-gray-900">
                <HausmeisterHeader title="Inventurprüfung" />
            
            <div className="p-4 pb-24">
                <Button
                    variant="ghost"
                    onClick={() => navigate(-1)}
                    className="mb-4 text-white"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Zurück
                </Button>

                <Button
                    onClick={() => setShowCreateAudit(!showCreateAudit)}
                    className="w-full mb-4 bg-blue-600 hover:bg-blue-700"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Neue Prüfung erstellen
                </Button>

                {showCreateAudit && (
                    <Card className="bg-gray-800 border-gray-700 mb-4">
                        <CardHeader>
                            <CardTitle className="text-white text-lg">Neue Prüfung</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label className="text-gray-300">Name der Prüfung</Label>
                                <Input
                                    value={newAudit.audit_name}
                                    onChange={(e) => setNewAudit({...newAudit, audit_name: e.target.value})}
                                    placeholder="z.B. Monatliche Inventur Januar"
                                    className="bg-gray-700 border-gray-600 text-white"
                                />
                            </div>

                            <div>
                                <Label className="text-gray-300">Art der Prüfung</Label>
                                <Select
                                    value={newAudit.audit_type}
                                    onValueChange={(value) => setNewAudit({...newAudit, audit_type: value})}
                                >
                                    <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="full_inventory">Vollständige Inventur</SelectItem>
                                        <SelectItem value="spot_check">Stichprobe</SelectItem>
                                        <SelectItem value="location_audit">Standortprüfung</SelectItem>
                                        <SelectItem value="annual_audit">Jahresinventur</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label className="text-gray-300">Standort (Optional)</Label>
                                <Select
                                    value={newAudit.location_filter}
                                    onValueChange={(value) => setNewAudit({...newAudit, location_filter: value})}
                                >
                                    <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                                        <SelectValue placeholder="Alle Standorte" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={null}>Alle Standorte</SelectItem>
                                        {locations.map(loc => (
                                            <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="pt-2 space-y-2">
                                <Button
                                    onClick={() => createAuditMutation.mutate(newAudit)}
                                    className="w-full bg-blue-600 hover:bg-blue-700"
                                    disabled={!newAudit.audit_name || createAuditMutation.isPending}
                                >
                                    Prüfung erstellen
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setShowCreateAudit(false)}
                                    className="w-full"
                                >
                                    Abbrechen
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className="space-y-3">
                    <h3 className="text-white font-semibold">Prüfungen</h3>
                    {isLoading ? (
                        <Card className="bg-gray-800 border-gray-700">
                            <CardContent className="p-4">
                                <p className="text-gray-400 text-center">Lädt...</p>
                            </CardContent>
                        </Card>
                    ) : audits.length === 0 ? (
                        <Card className="bg-gray-800 border-gray-700">
                            <CardContent className="p-8 text-center">
                                <p className="text-gray-400">Keine Prüfungen vorhanden</p>
                                <p className="text-gray-500 text-sm mt-1">Erstellen Sie eine neue Prüfung</p>
                            </CardContent>
                        </Card>
                    ) : (
                        audits.map(audit => {
                            const progress = audit.expected_asset_ids?.length > 0
                                ? Math.round(((audit.verified_asset_ids?.length || 0) / audit.expected_asset_ids.length) * 100)
                                : 0;

                            return (
                                <Card 
                                    key={audit.id} 
                                    className="bg-gray-800 border-gray-700 cursor-pointer hover:bg-gray-750"
                                    onClick={() => navigate(`/AssetAudit?auditId=${audit.id}`)}
                                >
                                    <CardContent className="p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <h4 className="text-white font-medium">{audit.audit_name}</h4>
                                            <span className={`text-xs px-2 py-1 rounded ${
                                                audit.status === 'completed' ? 'bg-green-600' :
                                                audit.status === 'in_progress' ? 'bg-blue-600' :
                                                'bg-gray-600'
                                            } text-white`}>
                                                {audit.status === 'completed' ? 'Abgeschlossen' :
                                                 audit.status === 'in_progress' ? 'In Bearbeitung' :
                                                 'Geplant'}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
                                            <span>{audit.audit_type === 'full_inventory' ? 'Vollständig' : 
                                                   audit.audit_type === 'spot_check' ? 'Stichprobe' :
                                                   audit.audit_type === 'location_audit' ? 'Standort' : 'Jährlich'}</span>
                                            <span>{audit.verified_asset_ids?.length || 0} / {audit.expected_asset_ids?.length || 0}</span>
                                        </div>
                                        {audit.status === 'in_progress' && (
                                            <div className="w-full bg-gray-700 rounded-full h-1.5">
                                                <div 
                                                    className="bg-blue-600 h-1.5 rounded-full"
                                                    style={{ width: `${progress}%` }}
                                                />
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            );
                        })
                    )}
                </div>
            </div>
            </div>
        </FeatureGate>
    );
}