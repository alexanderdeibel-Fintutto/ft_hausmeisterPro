import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, AlertCircle, Clock } from 'lucide-react';
import { format, addDays, parseISO, differenceInDays, startOfMonth, endOfMonth, addMonths } from 'date-fns';
import { de } from 'date-fns/locale';

export default function UpcomingMaintenanceWidget({ assets }) {
    const today = new Date();
    const nextMonthStart = startOfMonth(addMonths(today, 1));
    const nextMonthEnd = endOfMonth(addMonths(today, 1));

    // Filter assets with next_maintenance_date in the next month
    const upcomingMaintenance = assets
        .filter(asset => asset.next_maintenance_date)
        .map(asset => ({
            ...asset,
            date: parseISO(asset.next_maintenance_date),
            daysUntil: differenceInDays(parseISO(asset.next_maintenance_date), today)
        }))
        .filter(asset => asset.date >= nextMonthStart && asset.date <= nextMonthEnd)
        .sort((a, b) => a.date - b.date);

    const getPriorityBadge = (daysUntil) => {
        if (daysUntil < 0) {
            return <Badge className="bg-red-100 text-red-800">Überfällig</Badge>;
        } else if (daysUntil <= 7) {
            return <Badge className="bg-orange-100 text-orange-800">Diese Woche</Badge>;
        } else if (daysUntil <= 14) {
            return <Badge className="bg-yellow-100 text-yellow-800">Nächste 2 Wochen</Badge>;
        } else {
            return <Badge className="bg-blue-100 text-blue-800">Später</Badge>;
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    Kommende Wartungen (Nächster Monat)
                </CardTitle>
                <p className="text-sm text-gray-600">
                    {upcomingMaintenance.length} Wartungen im{' '}
                    {format(nextMonthStart, 'MMMM yyyy', { locale: de })}
                </p>
            </CardHeader>
            <CardContent>
                {upcomingMaintenance.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>Keine Wartungen im nächsten Monat geplant</p>
                    </div>
                ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                        {upcomingMaintenance.map(asset => (
                            <div
                                key={asset.id}
                                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-semibold text-gray-900">
                                            {asset.name}
                                        </h4>
                                        {getPriorityBadge(asset.daysUntil)}
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-gray-600">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {format(asset.date, 'dd.MM.yyyy', { locale: de })}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            {asset.daysUntil > 0 
                                                ? `in ${asset.daysUntil} Tagen`
                                                : asset.daysUntil === 0
                                                ? 'Heute'
                                                : `${Math.abs(asset.daysUntil)} Tage überfällig`
                                            }
                                        </span>
                                    </div>
                                    {asset.maintenance_recurrence_type && (
                                        <div className="text-xs text-gray-500 mt-1">
                                            Wiederkehrend: {
                                                {
                                                    daily: 'Täglich',
                                                    weekly: 'Wöchentlich',
                                                    monthly: 'Monatlich',
                                                    quarterly: 'Vierteljährlich',
                                                    semi_annual: 'Halbjährlich',
                                                    annual: 'Jährlich'
                                                }[asset.maintenance_recurrence_type]
                                            }
                                        </div>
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