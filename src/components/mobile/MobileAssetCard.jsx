import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, AlertCircle, Wrench, User, MoreVertical, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { useEnhancedOfflineAssets } from '../hooks/useEnhancedOfflineAssets';
import { useOrg } from '../contexts/OrgContext';
import useAuth from '../useAuth';
import { toast } from 'sonner';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function MobileAssetCard({ asset }) {
    const { selectedOrgId } = useOrg();
    const { user } = useAuth();
    const { isOnline, queueStatusUpdate } = useEnhancedOfflineAssets(selectedOrgId);
    const [updating, setUpdating] = useState(false);

    const handleQuickStatusChange = async (e, newStatus) => {
        e.preventDefault();
        e.stopPropagation();
        setUpdating(true);
        try {
            await queueStatusUpdate(asset.id, newStatus, user.id);
            toast.success(
                isOnline ? 'Status aktualisiert' : 'Status gespeichert (wird synchronisiert)', 
                { icon: isOnline ? '✓' : <WifiOff className="w-4 h-4" /> }
            );
        } catch (error) {
            toast.error('Fehler beim Aktualisieren');
        } finally {
            setUpdating(false);
        }
    };

    const statusColors = {
        available: 'bg-green-100 text-green-800',
        in_use: 'bg-blue-100 text-blue-800',
        maintenance: 'bg-yellow-100 text-yellow-800',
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

    const needsMaintenance = asset.next_maintenance_date && 
        new Date(asset.next_maintenance_date) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    return (
        <Link to={createPageUrl('AssetDetail') + '?id=' + asset.id}>
            <Card className="p-4 hover:shadow-md transition-shadow active:bg-gray-50">
                <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 text-sm leading-tight mb-1">
                            {asset.name}
                        </h4>
                        <p className="text-xs text-gray-500">
                            {asset.manufacturer} {asset.model}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge className={`${statusColors[asset.status]} text-[10px] px-2 py-0.5`}>
                            {statusLabels[asset.status]}
                        </Badge>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.preventDefault()}>
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-6 w-6"
                                    disabled={updating}
                                >
                                    <MoreVertical className="w-4 h-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={(e) => handleQuickStatusChange(e, 'available')}>
                                    Verfügbar
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => handleQuickStatusChange(e, 'in_use')}>
                                    Im Einsatz
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => handleQuickStatusChange(e, 'maintenance')}>
                                    Wartung
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => handleQuickStatusChange(e, 'broken')}>
                                    Defekt
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {needsMaintenance && (
                    <div className="flex items-center gap-1 text-xs text-orange-600 bg-orange-50 rounded px-2 py-1 mb-2">
                        <AlertCircle className="w-3 h-3" />
                        <span>Wartung fällig</span>
                    </div>
                )}

                <div className="flex items-center gap-3 text-xs text-gray-600">
                    {asset.current_location && (
                        <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            <span className="truncate">{asset.current_location}</span>
                        </div>
                    )}
                    {asset.assigned_to && (
                        <div className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            <span className="truncate">{asset.assigned_to}</span>
                        </div>
                    )}
                </div>
            </Card>
        </Link>
    );
}