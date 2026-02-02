import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Clock } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';
import useAuth from '../useAuth';
import { useAssetPermissions } from '../hooks/useAssetPermissions';

export default function AssetLocationTracker({ asset }) {
    const { user } = useAuth();
    const { canEditAssets } = useAssetPermissions();
    const queryClient = useQueryClient();
    const [newLocation, setNewLocation] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    const { data: locationHistory = [] } = useQuery({
        queryKey: ['asset-location-history', asset.id],
        queryFn: async () => {
            return await base44.entities.AssetHistory.filter(
                { 
                    asset_id: asset.id,
                    change_type: 'location_changed'
                },
                '-changed_at',
                50
            );
        },
        enabled: !!asset.id
    });

    const updateLocationMutation = useMutation({
        mutationFn: async (location) => {
            const oldLocation = asset.current_location;
            
            // Update asset
            await base44.entities.Asset.update(asset.id, {
                current_location: location
            });

            // Log history
            await base44.entities.AssetHistory.create({
                org_id: asset.org_id,
                asset_id: asset.id,
                change_type: 'location_changed',
                field_name: 'Standort',
                old_value: oldLocation || 'Nicht gesetzt',
                new_value: location,
                changed_by: user.id,
                changed_at: new Date().toISOString(),
                description: `Standort geändert von "${oldLocation || 'Nicht gesetzt'}" zu "${location}"`
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['asset'] });
            queryClient.invalidateQueries({ queryKey: ['asset-location-history'] });
            queryClient.invalidateQueries({ queryKey: ['asset-history'] });
            toast.success('Standort aktualisiert');
            setNewLocation('');
            setIsEditing(false);
        }
    });

    const handleUpdateLocation = () => {
        if (!newLocation.trim()) {
            toast.error('Bitte Standort eingeben');
            return;
        }
        updateLocationMutation.mutate(newLocation.trim());
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-blue-600" />
                    Standortverfolgung
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-start justify-between p-3 bg-blue-50 rounded-lg">
                    <div>
                        <div className="text-sm text-gray-600 mb-1">Aktueller Standort</div>
                        <div className="font-medium text-gray-900">
                            {asset.current_location || 'Nicht gesetzt'}
                        </div>
                    </div>
                    {canEditAssets && !isEditing && (
                        <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setIsEditing(true)}
                        >
                            <Navigation className="w-3 h-3 mr-1" />
                            Ändern
                        </Button>
                    )}
                </div>

                {isEditing && canEditAssets && (
                    <div className="space-y-3 border rounded-lg p-3">
                        <div className="space-y-2">
                            <Label>Neuer Standort</Label>
                            <Input
                                value={newLocation}
                                onChange={(e) => setNewLocation(e.target.value)}
                                placeholder="z.B. Lager A, Raum 102"
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button 
                                size="sm"
                                onClick={handleUpdateLocation}
                                disabled={updateLocationMutation.isPending}
                            >
                                Speichern
                            </Button>
                            <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => {
                                    setIsEditing(false);
                                    setNewLocation('');
                                }}
                            >
                                Abbrechen
                            </Button>
                        </div>
                    </div>
                )}

                <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Bewegungshistorie
                    </div>
                    {locationHistory.length === 0 ? (
                        <p className="text-sm text-gray-500 text-center py-4">
                            Keine Standortänderungen aufgezeichnet
                        </p>
                    ) : (
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                            {locationHistory.map((entry, index) => (
                                <div 
                                    key={entry.id} 
                                    className="border-l-2 border-blue-600 pl-3 py-2 text-sm"
                                >
                                    <div className="font-medium text-gray-900">
                                        {entry.new_value}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {format(parseISO(entry.changed_at), 'dd.MM.yyyy HH:mm', { locale: de })}
                                    </div>
                                    {entry.old_value && (
                                        <div className="text-xs text-gray-400 line-through">
                                            Vorher: {entry.old_value}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}