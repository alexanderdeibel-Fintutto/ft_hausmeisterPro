import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Clock, TrendingUp, Calendar, Trash2 } from 'lucide-react';
import { format, parseISO, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { de } from 'date-fns/locale';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export default function TimeReport({ taskId, projectId }) {
    const [user, setUser] = useState(null);
    const [period, setPeriod] = useState('week');
    const queryClient = useQueryClient();

    useEffect(() => {
        base44.auth.me().then(setUser).catch(() => {});
    }, []);

    const { data: timeEntries = [] } = useQuery({
        queryKey: ['timeEntries', taskId, projectId],
        queryFn: async () => {
            const filter = {};
            if (taskId) filter.task_id = taskId;
            if (projectId) filter.project_id = projectId;
            return await base44.entities.TimeEntry.filter(filter, '-start_time', 500);
        },
        enabled: !!(taskId || projectId)
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.TimeEntry.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['timeEntries']);
        }
    });

    const getFilteredEntries = () => {
        const now = new Date();
        let start, end;

        switch (period) {
            case 'today':
                start = new Date(now.setHours(0, 0, 0, 0));
                end = new Date(now.setHours(23, 59, 59, 999));
                break;
            case 'week':
                start = startOfWeek(now, { weekStartsOn: 1 });
                end = endOfWeek(now, { weekStartsOn: 1 });
                break;
            case 'month':
                start = startOfMonth(now);
                end = endOfMonth(now);
                break;
            default:
                return timeEntries;
        }

        return timeEntries.filter(entry => {
            const entryDate = new Date(entry.start_time);
            return entryDate >= start && entryDate <= end;
        });
    };

    const filteredEntries = getFilteredEntries();
    const totalMinutes = filteredEntries.reduce((sum, entry) => sum + (entry.duration_minutes || 0), 0);
    const totalHours = (totalMinutes / 60).toFixed(2);

    const groupByDate = () => {
        const groups = {};
        filteredEntries.forEach(entry => {
            const date = format(parseISO(entry.start_time), 'yyyy-MM-dd');
            if (!groups[date]) groups[date] = [];
            groups[date].push(entry);
        });
        return groups;
    };

    const dateGroups = groupByDate();

    const formatDuration = (minutes) => {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return `${h}h ${m}m`;
    };

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5" />
                            Zeitbericht
                        </CardTitle>
                        <Select value={period} onValueChange={setPeriod}>
                            <SelectTrigger className="w-40">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="today">Heute</SelectItem>
                                <SelectItem value="week">Diese Woche</SelectItem>
                                <SelectItem value="month">Dieser Monat</SelectItem>
                                <SelectItem value="all">Gesamt</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <div className="text-sm text-blue-600 mb-1">Gesamtzeit</div>
                            <div className="text-2xl font-bold text-blue-900">{totalHours}h</div>
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg">
                            <div className="text-sm text-green-600 mb-1">Einträge</div>
                            <div className="text-2xl font-bold text-green-900">{filteredEntries.length}</div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {Object.keys(dateGroups).sort().reverse().map(date => {
                            const entries = dateGroups[date];
                            const dayTotal = entries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0);
                            
                            return (
                                <div key={date} className="border rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-gray-500" />
                                            <span className="font-semibold">
                                                {format(parseISO(date), 'EEEE, dd.MM.yyyy', { locale: de })}
                                            </span>
                                        </div>
                                        <span className="text-sm font-medium text-blue-600">
                                            {formatDuration(dayTotal)}
                                        </span>
                                    </div>
                                    <div className="space-y-2">
                                        {entries.map(entry => (
                                            <div key={entry.id} className="flex items-start justify-between p-2 bg-gray-50 rounded text-sm">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <Clock className="w-3 h-3 text-gray-400" />
                                                        <span className="text-gray-700">
                                                            {format(parseISO(entry.start_time), 'HH:mm', { locale: de })}
                                                            {entry.end_time && ` - ${format(parseISO(entry.end_time), 'HH:mm', { locale: de })}`}
                                                        </span>
                                                        <span className="font-medium text-gray-900">
                                                            {formatDuration(entry.duration_minutes)}
                                                        </span>
                                                        {entry.is_manual && (
                                                            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">
                                                                Manuell
                                                            </span>
                                                        )}
                                                    </div>
                                                    {entry.description && (
                                                        <p className="text-gray-600 mt-1 ml-5">{entry.description}</p>
                                                    )}
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => deleteMutation.mutate(entry.id)}
                                                >
                                                    <Trash2 className="w-3 h-3 text-red-500" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                        {Object.keys(dateGroups).length === 0 && (
                            <div className="text-center py-8 text-gray-500">
                                Keine Zeiteinträge im gewählten Zeitraum
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}