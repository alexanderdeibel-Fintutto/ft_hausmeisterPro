import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Wrench, Calendar, DollarSign } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

export default function AssetMaintenanceHistory({ assetId }) {
    const { data: maintenanceHistory = [], isLoading } = useQuery({
        queryKey: ['assetMaintenance', assetId],
        queryFn: () => base44.entities.AssetMaintenance.filter({ asset_id: assetId }, '-performed_at'),
        enabled: !!assetId
    });

    const maintenanceTypeLabels = {
        routine: 'Routine',
        repair: 'Reparatur',
        inspection: 'Inspektion',
        calibration: 'Kalibrierung',
        cleaning: 'Reinigung'
    };

    const maintenanceTypeColors = {
        routine: 'bg-blue-100 text-blue-800',
        repair: 'bg-red-100 text-red-800',
        inspection: 'bg-green-100 text-green-800',
        calibration: 'bg-purple-100 text-purple-800',
        cleaning: 'bg-cyan-100 text-cyan-800'
    };

    if (isLoading) {
        return (
            <Card>
                <CardContent className="p-8 text-center">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Wartungshistorie</CardTitle>
            </CardHeader>
            <CardContent>
                {maintenanceHistory.length === 0 ? (
                    <div className="text-center py-8">
                        <Wrench className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-600">Noch keine Wartungen durchgeführt</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {maintenanceHistory.map((maintenance) => (
                            <div key={maintenance.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <Badge className={maintenanceTypeColors[maintenance.maintenance_type]}>
                                            {maintenanceTypeLabels[maintenance.maintenance_type]}
                                        </Badge>
                                        <span className="text-sm text-gray-600">
                                            {formatDistanceToNow(new Date(maintenance.performed_at), { locale: de, addSuffix: true })}
                                        </span>
                                    </div>
                                    {maintenance.cost && (
                                        <div className="flex items-center gap-1 text-sm font-medium">
                                            <DollarSign className="w-4 h-4" />
                                            {maintenance.cost.toFixed(2)} €
                                        </div>
                                    )}
                                </div>

                                {maintenance.description && (
                                    <p className="text-gray-700 mb-2">{maintenance.description}</p>
                                )}

                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {new Date(maintenance.performed_at).toLocaleDateString('de-DE')}
                                    </div>
                                    {maintenance.duration_minutes && (
                                        <div>
                                            Dauer: {Math.floor(maintenance.duration_minutes / 60)}h {maintenance.duration_minutes % 60}min
                                        </div>
                                    )}
                                </div>

                                {maintenance.condition_before && maintenance.condition_after && (
                                    <div className="mt-2 text-sm">
                                        <span className="text-gray-600">Zustand: </span>
                                        <span>{maintenance.condition_before}</span>
                                        <span className="mx-2">→</span>
                                        <span className="font-medium text-green-600">{maintenance.condition_after}</span>
                                    </div>
                                )}

                                {maintenance.parts_replaced && maintenance.parts_replaced.length > 0 && (
                                    <div className="mt-2 text-sm">
                                        <span className="text-gray-600">Ersetzte Teile: </span>
                                        {maintenance.parts_replaced.map((part, idx) => (
                                            <span key={idx}>
                                                {part.part_name} ({part.quantity}x)
                                                {idx < maintenance.parts_replaced.length - 1 && ', '}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}