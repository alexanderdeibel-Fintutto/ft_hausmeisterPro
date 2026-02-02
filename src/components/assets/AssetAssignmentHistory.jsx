import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

export default function AssetAssignmentHistory({ assetId }) {
    const { data: assignments = [], isLoading } = useQuery({
        queryKey: ['assetAssignments', assetId],
        queryFn: () => base44.entities.AssetAssignment.filter({ asset_id: assetId }, '-assigned_at'),
        enabled: !!assetId
    });

    if (isLoading) {
        return (
            <Card>
                <CardContent className="p-8 text-center">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Zuweisungshistorie</CardTitle>
            </CardHeader>
            <CardContent>
                {assignments.length === 0 ? (
                    <div className="text-center py-8">
                        <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-600">Noch keine Zuweisungen</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {assignments.map((assignment) => (
                            <div key={assignment.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-gray-400" />
                                        <span className="font-medium">{assignment.assigned_to}</span>
                                    </div>
                                    {!assignment.returned_at ? (
                                        <Badge className="bg-blue-100 text-blue-800">Aktiv</Badge>
                                    ) : (
                                        <Badge variant="outline">Zurückgegeben</Badge>
                                    )}
                                </div>

                                {assignment.purpose && (
                                    <p className="text-sm text-gray-700 mb-2">{assignment.purpose}</p>
                                )}

                                <div className="flex items-center gap-4 text-xs text-gray-600">
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        Ausgegeben: {formatDistanceToNow(new Date(assignment.assigned_at), { locale: de, addSuffix: true })}
                                    </div>
                                    {assignment.returned_at && (
                                        <div>
                                            Zurückgegeben: {formatDistanceToNow(new Date(assignment.returned_at), { locale: de, addSuffix: true })}
                                        </div>
                                    )}
                                </div>

                                {assignment.condition_at_checkout && (
                                    <div className="mt-2 text-xs text-gray-600">
                                        Zustand Ausgabe: {assignment.condition_at_checkout}
                                        {assignment.condition_at_return && (
                                            <> → Rückgabe: {assignment.condition_at_return}</>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}