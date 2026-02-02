import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, MapPin, DollarSign, AlertCircle, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

export default function AssetInfoCard({ asset }) {
    const statusColors = {
        available: 'bg-green-100 text-green-800',
        in_use: 'bg-blue-100 text-blue-800',
        maintenance: 'bg-orange-100 text-orange-800',
        broken: 'bg-red-100 text-red-800',
        retired: 'bg-gray-100 text-gray-800'
    };

    const statusLabels = {
        available: 'Verfügbar',
        in_use: 'Im Einsatz',
        maintenance: 'Wartung',
        broken: 'Defekt',
        retired: 'Ausgemustert'
    };

    const maintenanceOverdue = asset.next_maintenance_date && 
        new Date(asset.next_maintenance_date) < new Date();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Asset-Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {asset.image_url && (
                    <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden mb-4">
                        <img src={asset.image_url} alt={asset.name} className="w-full h-full object-cover" />
                    </div>
                )}

                <div>
                    <div className="text-sm text-gray-600 mb-1">Status</div>
                    <Badge className={statusColors[asset.status]}>
                        {statusLabels[asset.status]}
                    </Badge>
                </div>

                {asset.condition && (
                    <div>
                        <div className="text-sm text-gray-600 mb-1">Zustand</div>
                        <div className="font-medium">
                            {asset.condition === 'excellent' ? 'Ausgezeichnet' :
                             asset.condition === 'good' ? 'Gut' :
                             asset.condition === 'fair' ? 'Befriedigend' :
                             asset.condition === 'poor' ? 'Schlecht' : 'Defekt'}
                        </div>
                    </div>
                )}

                {asset.serial_number && (
                    <div>
                        <div className="text-sm text-gray-600 mb-1">Seriennummer</div>
                        <div className="font-mono text-sm">{asset.serial_number}</div>
                    </div>
                )}

                {asset.current_location && (
                    <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                        <div className="flex-1">
                            <div className="text-sm text-gray-600">Standort</div>
                            <div>{asset.current_location}</div>
                        </div>
                    </div>
                )}

                {asset.purchase_date && (
                    <div className="flex items-start gap-2">
                        <CalendarDays className="w-4 h-4 text-gray-400 mt-0.5" />
                        <div className="flex-1">
                            <div className="text-sm text-gray-600">Kaufdatum</div>
                            <div>{new Date(asset.purchase_date).toLocaleDateString('de-DE')}</div>
                        </div>
                    </div>
                )}

                {asset.purchase_price && (
                    <div className="flex items-start gap-2">
                        <DollarSign className="w-4 h-4 text-gray-400 mt-0.5" />
                        <div className="flex-1">
                            <div className="text-sm text-gray-600">Kaufpreis</div>
                            <div>{asset.purchase_price.toFixed(2)} €</div>
                        </div>
                    </div>
                )}

                {asset.warranty_until && (
                    <div className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-gray-400 mt-0.5" />
                        <div className="flex-1">
                            <div className="text-sm text-gray-600">Garantie bis</div>
                            <div>{new Date(asset.warranty_until).toLocaleDateString('de-DE')}</div>
                        </div>
                    </div>
                )}

                {asset.next_maintenance_date && (
                    <div className={`p-3 rounded-lg ${maintenanceOverdue ? 'bg-red-50' : 'bg-blue-50'}`}>
                        <div className="flex items-center gap-2 mb-1">
                            <AlertCircle className={`w-4 h-4 ${maintenanceOverdue ? 'text-red-600' : 'text-blue-600'}`} />
                            <span className={`font-medium ${maintenanceOverdue ? 'text-red-900' : 'text-blue-900'}`}>
                                {maintenanceOverdue ? 'Wartung überfällig' : 'Nächste Wartung'}
                            </span>
                        </div>
                        <div className="text-sm text-gray-700">
                            {new Date(asset.next_maintenance_date).toLocaleDateString('de-DE')}
                            {' '}
                            ({formatDistanceToNow(new Date(asset.next_maintenance_date), { locale: de, addSuffix: true })})
                        </div>
                    </div>
                )}

                {asset.notes && (
                    <div>
                        <div className="text-sm text-gray-600 mb-1">Notizen</div>
                        <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded">
                            {asset.notes}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}