import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, AlertCircle, Edit, MapPin, Activity } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

export default function InventoryList({ title, assets, onEdit, type }) {
    const getStatusColor = (status) => {
        const colors = {
            available: 'bg-green-100 text-green-800',
            in_use: 'bg-blue-100 text-blue-800',
            maintenance: 'bg-orange-100 text-orange-800',
            broken: 'bg-red-100 text-red-800',
            retired: 'bg-gray-100 text-gray-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getConditionColor = (condition) => {
        const colors = {
            excellent: 'text-green-600',
            good: 'text-blue-600',
            fair: 'text-yellow-600',
            poor: 'text-orange-600',
            defective: 'text-red-600'
        };
        return colors[condition] || 'text-gray-600';
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                        {type === 'scanned' ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                            <AlertCircle className="w-5 h-5 text-red-600" />
                        )}
                        {title}
                    </span>
                    <Badge variant="outline">{assets.length}</Badge>
                </CardTitle>
            </CardHeader>
            <CardContent>
                {assets.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <p>
                            {type === 'scanned' 
                                ? 'Noch keine Assets gescannt' 
                                : 'Alle Assets gescannt!'
                            }
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3 max-h-[600px] overflow-y-auto">
                        {assets.map((asset) => (
                            <div
                                key={asset.id}
                                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <h4 className="font-semibold text-gray-900">
                                                {asset.name}
                                            </h4>
                                            <Badge className={getStatusColor(asset.status)}>
                                                {asset.status}
                                            </Badge>
                                        </div>

                                        <div className="space-y-1 text-sm text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <Activity className={`w-4 h-4 ${getConditionColor(asset.condition)}`} />
                                                <span>Zustand: {asset.condition}</span>
                                            </div>
                                            
                                            {asset.current_location && (
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="w-4 h-4" />
                                                    <span>{asset.current_location}</span>
                                                </div>
                                            )}

                                            {type === 'scanned' && asset.scanned_at && (
                                                <div className="text-xs text-green-600 mt-2">
                                                    Gescannt: {format(parseISO(asset.scanned_at), 'dd.MM.yyyy HH:mm', { locale: de })}
                                                </div>
                                            )}

                                            {type === 'scanned' && asset.changes && asset.changes.length > 0 && (
                                                <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
                                                    <span className="font-medium text-blue-800">
                                                        {asset.changes.length} Änderung(en) erfasst
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {type === 'scanned' && onEdit && (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => onEdit(asset)}
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}