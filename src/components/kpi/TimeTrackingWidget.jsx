import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Clock, TrendingUp, Calendar } from 'lucide-react';
import { startOfWeek, startOfMonth, endOfWeek, endOfMonth } from 'date-fns';

export default function TimeTrackingWidget({ config }) {
    const { data: timeEntries = [] } = useQuery({
        queryKey: ['timeEntries', config?.team_id, config?.project_id],
        queryFn: async () => {
            const filter = {};
            if (config?.team_id) filter.team_id = config.team_id;
            if (config?.project_id) filter.project_id = config.project_id;
            return await base44.entities.TimeEntry.filter(filter, '-start_time', 2000);
        }
    });

    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    const todayEntries = timeEntries.filter(e => {
        const date = new Date(e.start_time);
        return date.toDateString() === now.toDateString();
    });

    const weekEntries = timeEntries.filter(e => {
        const date = new Date(e.start_time);
        return date >= weekStart && date <= weekEnd;
    });

    const monthEntries = timeEntries.filter(e => {
        const date = new Date(e.start_time);
        return date >= monthStart && date <= monthEnd;
    });

    const calculateHours = (entries) => {
        const minutes = entries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0);
        return (minutes / 60).toFixed(1);
    };

    const todayHours = calculateHours(todayEntries);
    const weekHours = calculateHours(weekEntries);
    const monthHours = calculateHours(monthEntries);
    const totalHours = calculateHours(timeEntries);

    const avgDailyHours = weekEntries.length > 0 
        ? (parseFloat(weekHours) / 7).toFixed(1)
        : '0.0';

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Clock className="w-5 h-5 text-purple-600" />
                    Zeiterfassung
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-purple-50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-purple-900">{todayHours}h</div>
                        <div className="text-xs text-purple-600">Heute</div>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-blue-900">{weekHours}h</div>
                        <div className="text-xs text-blue-600">Diese Woche</div>
                    </div>
                    <div className="bg-indigo-50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-indigo-900">{monthHours}h</div>
                        <div className="text-xs text-indigo-600">Dieser Monat</div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-green-900">{totalHours}h</div>
                        <div className="text-xs text-green-600">Gesamt</div>
                    </div>
                </div>

                <div className="pt-3 border-t space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4" />
                            Durchschnitt/Tag
                        </span>
                        <span className="font-bold text-gray-900">{avgDailyHours}h</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            Einträge (Woche)
                        </span>
                        <span className="font-bold text-gray-900">{weekEntries.length}</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}