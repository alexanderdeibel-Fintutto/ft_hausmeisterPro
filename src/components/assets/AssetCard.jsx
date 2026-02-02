import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Hammer, Car, Wrench, Box, AlertCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { formatDistanceToNow, format } from 'date-fns';
import { de } from 'date-fns/locale';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../contexts/OrgContext';

export default function AssetCard({ asset }) {
    const { selectedOrgId } = useOrg();
    
    const { data: customFields = [] } = useQuery({
        queryKey: ['asset-custom-fields-display', selectedOrgId],
        queryFn: () => base44.entities.AssetCustomField.filter({ 
            org_id: selectedOrgId, 
            is_active: true,
            show_in_list: true
        }, 'order'),
        enabled: !!selectedOrgId
    });

    const statusColors = {
        available: 'bg-green-100 text-green-800 border-green-200',
        in_use: 'bg-blue-100 text-blue-800 border-blue-200',
        maintenance: 'bg-orange-100 text-orange-800 border-orange-200',
        broken: 'bg-red-100 text-red-800 border-red-200',
        retired: 'bg-gray-100 text-gray-800 border-gray-200'
    };

    const statusLabels = {
        available: 'Verfügbar',
        in_use: 'Im Einsatz',
        maintenance: 'Wartung',
        broken: 'Defekt',
        retired: 'Ausgemustert'
    };

    const conditionColors = {
        excellent: 'text-green-600',
        good: 'text-blue-600',
        fair: 'text-yellow-600',
        poor: 'text-orange-600',
        defective: 'text-red-600'
    };

    const assetTypeIcons = {
        tool: Hammer,
        equipment: Wrench,
        vehicle: Car,
        appliance: Box,
        other: Box
    };

    const Icon = assetTypeIcons[asset.asset_type] || Box;

    const maintenanceOverdue = asset.next_maintenance_date && 
        new Date(asset.next_maintenance_date) < new Date();

    return (
        <Link to={createPageUrl('AssetDetail') + `?id=${asset.id}`}>
            <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                    <div className="flex items-start gap-3 mb-3">
                        <div className={`p-3 rounded-lg ${
                            asset.status === 'available' ? 'bg-green-100' :
                            asset.status === 'in_use' ? 'bg-blue-100' :
                            asset.status === 'maintenance' ? 'bg-orange-100' :
                            'bg-gray-100'
                        }`}>
                            <Icon className={`w-6 h-6 ${
                                asset.status === 'available' ? 'text-green-600' :
                                asset.status === 'in_use' ? 'text-blue-600' :
                                asset.status === 'maintenance' ? 'text-orange-600' :
                                'text-gray-600'
                            }`} />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 truncate">{asset.name}</h3>
                            <p className="text-sm text-gray-600">
                                {asset.manufacturer} {asset.model && `· ${asset.model}`}
                            </p>
                        </div>

                        <Badge className={statusColors[asset.status]}>
                            {statusLabels[asset.status]}
                        </Badge>
                    </div>

                    {asset.serial_number && (
                        <div className="text-xs text-gray-500 mb-2">
                            SN: {asset.serial_number}
                        </div>
                    )}

                    {asset.current_location && (
                        <div className="text-sm text-gray-600 mb-2">
                            📍 {asset.current_location}
                        </div>
                    )}

                    {asset.condition && (
                        <div className="flex items-center gap-2 text-sm mb-2">
                            <span className="text-gray-600">Zustand:</span>
                            <span className={`font-medium ${conditionColors[asset.condition]}`}>
                                {asset.condition === 'excellent' ? 'Ausgezeichnet' :
                                 asset.condition === 'good' ? 'Gut' :
                                 asset.condition === 'fair' ? 'Befriedigend' :
                                 asset.condition === 'poor' ? 'Schlecht' : 'Defekt'}
                            </span>
                        </div>
                    )}

                    {maintenanceOverdue && (
                        <div className="flex items-center gap-2 text-sm text-orange-600 bg-orange-50 p-2 rounded mt-2">
                            <AlertCircle className="w-4 h-4" />
                            <span>Wartung überfällig</span>
                        </div>
                    )}

                    {asset.next_maintenance_date && !maintenanceOverdue && (
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                            <Clock className="w-3 h-3" />
                            <span>
                                Wartung in {formatDistanceToNow(new Date(asset.next_maintenance_date), { locale: de })}
                            </span>
                        </div>
                    )}

                    {/* Custom Fields */}
                    {customFields.length > 0 && asset.custom_fields && (
                        <div className="mt-3 pt-3 border-t space-y-1">
                            {customFields.map(field => {
                                const value = asset.custom_fields[field.field_name];
                                if (!value) return null;
                                
                                let displayValue = value;
                                if (field.field_type === 'date') {
                                    displayValue = format(new Date(value), 'dd.MM.yyyy');
                                } else if (field.field_type === 'checkbox') {
                                    displayValue = value ? 'Ja' : 'Nein';
                                }
                                
                                return (
                                    <div key={field.id} className="flex justify-between items-center text-xs">
                                        <span className="text-gray-600">{field.display_name}:</span>
                                        <span className="font-medium text-gray-900">{displayValue}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>
        </Link>
    );
}