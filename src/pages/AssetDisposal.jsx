import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../components/contexts/OrgContext';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Upload, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';

export default function AssetDisposalPage() {
    const navigate = useNavigate();
    const { selectedOrgId } = useOrg();
    const queryClient = useQueryClient();
    const urlParams = new URLSearchParams(window.location.search);
    const assetId = urlParams.get('assetId');
    const assetName = urlParams.get('assetName');

    const [formData, setFormData] = useState({
        disposal_type: 'retirement',
        disposal_reason: 'end_of_life',
        disposal_date: new Date().toISOString().split('T')[0],
        disposal_cost: '',
        sale_price: '',
        recipient: '',
        description: '',
        notes: ''
    });

    const [photos, setPhotos] = useState([]);
    const [uploading, setUploading] = useState(false);

    const disposalMutation = useMutation({
        mutationFn: async (data) => {
            const user = await base44.auth.me();
            
            // Upload photos
            const photoUrls = [];
            for (const photo of photos) {
                const { file_url } = await base44.integrations.Core.UploadFile({ file: photo });
                photoUrls.push(file_url);
            }

            // Create disposal record
            const disposal = await base44.entities.AssetDisposal.create({
                org_id: selectedOrgId,
                asset_id: assetId,
                asset_name: assetName,
                ...data,
                disposal_cost: data.disposal_cost ? parseFloat(data.disposal_cost) : null,
                sale_price: data.sale_price ? parseFloat(data.sale_price) : null,
                photo_urls: photoUrls,
                disposed_by: user.id,
                approval_status: 'pending'
            });

            // Update asset status to retired
            await base44.entities.Asset.update(assetId, {
                status: 'retired'
            });

            // Log to history
            await base44.entities.AssetHistory.create({
                org_id: selectedOrgId,
                asset_id: assetId,
                change_type: 'status_changed',
                field_name: 'status',
                old_value: 'various',
                new_value: 'retired',
                changed_by: user.id,
                changed_at: new Date().toISOString(),
                description: `Asset zur Entsorgung vorgemerkt: ${data.disposal_reason}`
            });

            return disposal;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['assets']);
            queryClient.invalidateQueries(['asset-history']);
            toast.success('Asset zur Entsorgung vorgemerkt');
            navigate(-1);
        },
        onError: (error) => {
            toast.error('Fehler beim Erstellen der Entsorgung: ' + error.message);
        }
    });

    const handlePhotoCapture = async (e) => {
        const files = Array.from(e.target.files);
        setPhotos([...photos, ...files]);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        disposalMutation.mutate(formData);
    };

    return (
        <FeatureGate requiredTier="pro" featureName="Asset-Entsorgung">
            <div className="min-h-screen bg-gray-900">
                <HausmeisterHeader title="Asset aussondern" />
            
            <div className="p-4 pb-24">
                <Button
                    variant="ghost"
                    onClick={() => navigate(-1)}
                    className="mb-4 text-white"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Zurück
                </Button>

                <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-orange-500" />
                            {assetName} aussondern
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Label className="text-gray-300">Entsorgungsart</Label>
                                <Select
                                    value={formData.disposal_type}
                                    onValueChange={(value) => setFormData({...formData, disposal_type: value})}
                                >
                                    <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="retirement">Aussonderung</SelectItem>
                                        <SelectItem value="sale">Verkauf</SelectItem>
                                        <SelectItem value="donation">Spende</SelectItem>
                                        <SelectItem value="recycling">Recycling</SelectItem>
                                        <SelectItem value="disposal">Entsorgung</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label className="text-gray-300">Grund</Label>
                                <Select
                                    value={formData.disposal_reason}
                                    onValueChange={(value) => setFormData({...formData, disposal_reason: value})}
                                >
                                    <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="end_of_life">Lebensdauer erreicht</SelectItem>
                                        <SelectItem value="irreparable_damage">Irreparabler Schaden</SelectItem>
                                        <SelectItem value="obsolete">Veraltet</SelectItem>
                                        <SelectItem value="upgrade">Upgrade</SelectItem>
                                        <SelectItem value="loss">Verlust</SelectItem>
                                        <SelectItem value="theft">Diebstahl</SelectItem>
                                        <SelectItem value="other">Sonstiges</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label className="text-gray-300">Datum</Label>
                                <Input
                                    type="date"
                                    value={formData.disposal_date}
                                    onChange={(e) => setFormData({...formData, disposal_date: e.target.value})}
                                    className="bg-gray-700 border-gray-600 text-white"
                                    required
                                />
                            </div>

                            <div>
                                <Label className="text-gray-300">Entsorgungskosten (€)</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={formData.disposal_cost}
                                    onChange={(e) => setFormData({...formData, disposal_cost: e.target.value})}
                                    className="bg-gray-700 border-gray-600 text-white"
                                    placeholder="0.00"
                                />
                            </div>

                            {formData.disposal_type === 'sale' && (
                                <>
                                    <div>
                                        <Label className="text-gray-300">Verkaufspreis (€)</Label>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            value={formData.sale_price}
                                            onChange={(e) => setFormData({...formData, sale_price: e.target.value})}
                                            className="bg-gray-700 border-gray-600 text-white"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-gray-300">Käufer</Label>
                                        <Input
                                            value={formData.recipient}
                                            onChange={(e) => setFormData({...formData, recipient: e.target.value})}
                                            className="bg-gray-700 border-gray-600 text-white"
                                        />
                                    </div>
                                </>
                            )}

                            {formData.disposal_type === 'donation' && (
                                <div>
                                    <Label className="text-gray-300">Empfänger</Label>
                                    <Input
                                        value={formData.recipient}
                                        onChange={(e) => setFormData({...formData, recipient: e.target.value})}
                                        className="bg-gray-700 border-gray-600 text-white"
                                    />
                                </div>
                            )}

                            <div>
                                <Label className="text-gray-300">Beschreibung</Label>
                                <Textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    className="bg-gray-700 border-gray-600 text-white"
                                    rows={4}
                                    placeholder="Details zur Entsorgung..."
                                />
                            </div>

                            <div>
                                <Label className="text-gray-300">Notizen</Label>
                                <Textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                    className="bg-gray-700 border-gray-600 text-white"
                                    rows={2}
                                />
                            </div>

                            <div>
                                <Label className="text-gray-300 mb-2 block">Fotos ({photos.length})</Label>
                                <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-blue-500 transition-colors">
                                    <Upload className="w-5 h-5 text-gray-400" />
                                    <span className="text-gray-400">Fotos hinzufügen</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        capture="environment"
                                        onChange={handlePhotoCapture}
                                        className="hidden"
                                    />
                                </label>
                            </div>

                            <div className="pt-4 space-y-2">
                                <Button
                                    type="submit"
                                    className="w-full bg-orange-600 hover:bg-orange-700"
                                    disabled={disposalMutation.isPending || uploading}
                                >
                                    {disposalMutation.isPending ? 'Wird gespeichert...' : 'Entsorgung einreichen'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => navigate(-1)}
                                >
                                    Abbrechen
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
            </div>
        </FeatureGate>
    );
}