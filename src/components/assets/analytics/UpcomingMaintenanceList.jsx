import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, AlertTriangle } from 'lucide-react';
import { format, parseISO, differenceInDays, isPast } from 'date-fns';
import { de } from 'date-fns/locale';

export default function UpcomingMaintenanceList({ assets }) {
    const upcomingMaintenance = React.useMemo(() => {
        return assets
            .filter(a => a.next_maintenance_date)
            .map(a => ({
                ...a,
                daysUntil: differenceInDays(parseISO(a.next_maintenance_date), new Date()),
                isOverdue: isPast(parseISO(a.next_maintenance_date))
            }))
            .sort((a, b) => a.daysUntil - b.daysUntil)
            .slice(0, 10);
    }, [assets]);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Anstehende Wartungen (Top 10)
                </CardTitle>
            </CardHeader>
            <CardContent>
                {upcomingMaintenance.length === 0 ? (
                    <p className="text-gray-600 text-center py-8">
                        Keine geplanten Wartungen
                    </p>
                ) : (
                    <div className="space-y-3">
                        {upcomingMaintenance.map(asset => (
                            <div 
                                key={asset.id}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                            >
                                <div className="flex-1">
                                    <div className="font-medium text-gray-900">{asset.name}</div>
                                    <div className="text-sm text-gray-600">
                                        {asset.manufacturer && `${asset.manufacturer} · `}
                                        {asset.model}
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-right">
                                        <div className="text-sm font-medium">
                                            {format(parseISO(asset.next_maintenance_date), 'dd. MMM yyyy', { locale: de })}
                                        </div>
                                        <div className="text-xs text-gray-600">
                                            {asset.isOverdue 
                                                ? `${Math.abs(asset.daysUntil)} Tage überfällig`
                                                : asset.daysUntil === 0
                                                    ? 'Heute'
                                                    : `in ${asset.daysUntil} Tagen`
                                            }
                                        </div>
                                    </div>
                                    {asset.isOverdue ? (
                                        <Badge variant="destructive" className="gap-1">
                                            <AlertTriangle className="w-3 h-3" />
                                            Überfällig
                                        </Badge>
                                    ) : asset.daysUntil <= 7 ? (
                                        <Badge className="bg-orange-500">
                                            Dringend
                                        </Badge>
                                    ) : (
                                        <Badge variant="outline">
                                            Geplant
                                        </Badge>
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