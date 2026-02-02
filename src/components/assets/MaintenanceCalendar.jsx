import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../contexts/OrgContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { de } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function MaintenanceCalendar() {
    const { selectedOrgId } = useOrg();
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const { data: assets = [], isLoading } = useQuery({
        queryKey: ['assets-calendar', selectedOrgId],
        queryFn: async () => {
            const allAssets = await base44.entities.Asset.filter({ org_id: selectedOrgId });
            return allAssets.filter(a => a.next_maintenance_date);
        },
        enabled: !!selectedOrgId
    });

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    const getAssetsForDay = (day) => {
        return assets.filter(asset => {
            if (!asset.next_maintenance_date) return false;
            const maintenanceDate = new Date(asset.next_maintenance_date);
            return isSameDay(maintenanceDate, day);
        });
    };

    const getStatusForDay = (day) => {
        const assetsOnDay = getAssetsForDay(day);
        if (assetsOnDay.length === 0) return null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const dayDate = new Date(day);
        dayDate.setHours(0, 0, 0, 0);

        if (dayDate < today) return 'overdue';
        if (dayDate.getTime() === today.getTime()) return 'today';
        if (dayDate <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)) return 'urgent';
        return 'upcoming';
    };

    const statusColors = {
        overdue: 'bg-red-100 border-red-500 text-red-900',
        today: 'bg-yellow-100 border-yellow-500 text-yellow-900',
        urgent: 'bg-orange-100 border-orange-500 text-orange-900',
        upcoming: 'bg-blue-100 border-blue-500 text-blue-900'
    };

    if (isLoading) {
        return (
            <Card>
                <CardContent className="p-6">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Wartungskalender
                    </span>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <span className="text-base font-normal min-w-[120px] text-center">
                            {format(currentMonth, 'MMMM yyyy', { locale: de })}
                        </span>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                        >
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-7 gap-2">
                    {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(day => (
                        <div key={day} className="text-center text-xs font-semibold text-gray-600 py-2">
                            {day}
                        </div>
                    ))}
                    
                    {/* Padding for days before month starts */}
                    {Array.from({ length: (monthStart.getDay() + 6) % 7 }).map((_, i) => (
                        <div key={`padding-${i}`} className="aspect-square" />
                    ))}

                    {daysInMonth.map(day => {
                        const assetsOnDay = getAssetsForDay(day);
                        const status = getStatusForDay(day);
                        const isToday = isSameDay(day, new Date());

                        return (
                            <div
                                key={day.toISOString()}
                                className={`aspect-square p-1 border rounded-lg ${
                                    !isSameMonth(day, currentMonth) ? 'text-gray-300' : ''
                                } ${isToday ? 'ring-2 ring-blue-500' : ''} ${
                                    status ? statusColors[status] : 'bg-white'
                                }`}
                            >
                                <div className="text-xs font-medium text-center mb-1">
                                    {format(day, 'd')}
                                </div>
                                {assetsOnDay.length > 0 && (
                                    <div className="text-center">
                                        <Badge variant="outline" className="text-[10px] px-1 py-0">
                                            {assetsOnDay.length}
                                        </Badge>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Legende */}
                <div className="mt-4 pt-4 border-t grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-red-100 border border-red-500 rounded"></div>
                        <span>Überfällig</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-yellow-100 border border-yellow-500 rounded"></div>
                        <span>Heute</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-orange-100 border border-orange-500 rounded"></div>
                        <span>Diese Woche</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-blue-100 border border-blue-500 rounded"></div>
                        <span>Bald</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}