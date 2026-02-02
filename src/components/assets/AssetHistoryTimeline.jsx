import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useEnhancedOfflineAssets } from '../hooks/useEnhancedOfflineAssets';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { History, User, Calendar, Filter, X } from 'lucide-react';
import { format, parseISO, isWithinInterval } from 'date-fns';
import { de } from 'date-fns/locale';

export default function AssetHistoryTimeline({ assetId, orgId }) {
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const { isOnline, getCachedData, cacheAllData } = useEnhancedOfflineAssets(orgId);
    const [showFilter, setShowFilter] = useState(false);

    const { data: history = [], isLoading } = useQuery({
        queryKey: ['asset-history', assetId],
        queryFn: async () => {
            const data = await base44.entities.AssetHistory.filter(
                { org_id: orgId, asset_id: assetId },
                '-changed_at',
                500
            );
            // Cache for offline
            cacheAllData(null, null, data);
            return data;
        },
        enabled: !!assetId && !!orgId && isOnline,
        initialData: !isOnline ? getCachedData('history').filter(h => h.asset_id === assetId) : undefined
    });

    const { data: users = [] } = useQuery({
        queryKey: ['users-for-history'],
        queryFn: async () => {
            return await base44.entities.User.list();
        }
    });

    const getUserName = (userId) => {
        const user = users.find(u => u.id === userId);
        return user?.full_name || user?.email || 'Unbekannt';
    };

    const filteredHistory = history.filter(entry => {
        if (!dateFrom && !dateTo) return true;
        
        const entryDate = parseISO(entry.changed_at);
        
        if (dateFrom && dateTo) {
            return isWithinInterval(entryDate, {
                start: parseISO(dateFrom),
                end: parseISO(dateTo + 'T23:59:59')
            });
        }
        
        if (dateFrom) {
            return entryDate >= parseISO(dateFrom);
        }
        
        if (dateTo) {
            return entryDate <= parseISO(dateTo + 'T23:59:59');
        }
        
        return true;
    });

    const getChangeTypeLabel = (type) => {
        const labels = {
            created: 'Erstellt',
            status_changed: 'Status geändert',
            location_changed: 'Standort geändert',
            condition_changed: 'Zustand geändert',
            assigned: 'Zugewiesen',
            unassigned: 'Zuweisung entfernt',
            maintenance_performed: 'Wartung durchgeführt',
            maintenance_scheduled: 'Wartung geplant',
            updated: 'Aktualisiert'
        };
        return labels[type] || type;
    };

    const getChangeTypeColor = (type) => {
        const colors = {
            created: 'bg-blue-100 text-blue-800',
            status_changed: 'bg-purple-100 text-purple-800',
            location_changed: 'bg-yellow-100 text-yellow-800',
            condition_changed: 'bg-orange-100 text-orange-800',
            assigned: 'bg-green-100 text-green-800',
            unassigned: 'bg-gray-100 text-gray-800',
            maintenance_performed: 'bg-teal-100 text-teal-800',
            maintenance_scheduled: 'bg-indigo-100 text-indigo-800',
            updated: 'bg-slate-100 text-slate-800'
        };
        return colors[type] || 'bg-gray-100 text-gray-800';
    };

    const clearFilters = () => {
        setDateFrom('');
        setDateTo('');
    };

    if (isLoading) {
        return (
            <Card>
                <CardContent className="p-6 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <History className="w-5 h-5 text-blue-600" />
                        Änderungsverlauf
                    </CardTitle>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowFilter(!showFilter)}
                    >
                        <Filter className="w-4 h-4 mr-2" />
                        Filter
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {showFilter && (
                    <div className="mb-6 p-4 bg-gray-50 rounded-lg space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="date-from">Von Datum</Label>
                                <Input
                                    id="date-from"
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="date-to">Bis Datum</Label>
                                <Input
                                    id="date-to"
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                />
                            </div>
                        </div>
                        {(dateFrom || dateTo) && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={clearFilters}
                            >
                                <X className="w-4 h-4 mr-2" />
                                Filter zurücksetzen
                            </Button>
                        )}
                    </div>
                )}

                {filteredHistory.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <History className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>Keine Änderungen im gewählten Zeitraum</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="text-sm text-gray-600 mb-4">
                            {filteredHistory.length} Einträge gefunden
                        </div>
                        <div className="space-y-4 max-h-[600px] overflow-y-auto">
                            {filteredHistory.map((entry, index) => (
                                <div
                                    key={entry.id || index}
                                    className="relative pl-8 pb-4 border-l-2 border-gray-200 last:border-0"
                                >
                                    <div className="absolute -left-2 top-0 w-4 h-4 rounded-full bg-blue-600"></div>
                                    
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <div className="flex items-start justify-between gap-3 mb-2">
                                            <Badge className={getChangeTypeColor(entry.change_type)}>
                                                {getChangeTypeLabel(entry.change_type)}
                                            </Badge>
                                            <span className="text-xs text-gray-500">
                                                {format(parseISO(entry.changed_at), 'dd.MM.yyyy HH:mm', { locale: de })}
                                            </span>
                                        </div>

                                        {entry.description && (
                                            <p className="text-sm text-gray-700 mb-2">
                                                {entry.description}
                                            </p>
                                        )}

                                        {entry.field_name && (
                                            <div className="text-sm text-gray-600 mb-2">
                                                <span className="font-medium">{entry.field_name}:</span>{' '}
                                                {entry.old_value && (
                                                    <span className="line-through text-red-600">
                                                        {entry.old_value}
                                                    </span>
                                                )}
                                                {entry.old_value && entry.new_value && ' → '}
                                                {entry.new_value && (
                                                    <span className="text-green-600 font-medium">
                                                        {entry.new_value}
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                                            <User className="w-3 h-3" />
                                            <span>{getUserName(entry.changed_by)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}