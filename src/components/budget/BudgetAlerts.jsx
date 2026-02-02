import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { AlertTriangle, CheckCircle, X } from 'lucide-react';
import { toast } from 'sonner';

export default function BudgetAlerts({ projectId }) {
    const queryClient = useQueryClient();

    const { data: alerts = [] } = useQuery({
        queryKey: ['budgetAlerts', projectId],
        queryFn: () => base44.entities.BudgetAlert.filter({ 
            project_id: projectId,
            is_resolved: false
        }, '-created_date', 50),
        enabled: !!projectId
    });

    const resolveMutation = useMutation({
        mutationFn: (id) => base44.entities.BudgetAlert.update(id, {
            is_resolved: true,
            resolved_at: new Date().toISOString()
        }),
        onSuccess: () => {
            queryClient.invalidateQueries(['budgetAlerts']);
            toast.success('Warnung als behoben markiert');
        }
    });

    const severityConfig = {
        low: { color: 'bg-blue-100 text-blue-800', icon: AlertTriangle },
        medium: { color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
        high: { color: 'bg-orange-100 text-orange-800', icon: AlertTriangle },
        critical: { color: 'bg-red-100 text-red-800', icon: AlertTriangle }
    };

    const typeLabels = {
        budget_warning: 'Budget-Warnung',
        budget_exceeded: 'Budget überschritten',
        schedule_delay: 'Zeitverzögerung',
        forecast_overrun: 'Prognose-Überschreitung'
    };

    if (alerts.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        Budget-Warnungen
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-center text-gray-500 py-4">Keine aktiven Warnungen</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                    Budget-Warnungen ({alerts.length})
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {alerts.map(alert => {
                        const config = severityConfig[alert.severity] || severityConfig.medium;
                        const Icon = config.icon;

                        return (
                            <div key={alert.id} className="p-4 border rounded-lg">
                                <div className="flex items-start gap-3">
                                    <Icon className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                                            <Badge className={config.color}>
                                                {typeLabels[alert.alert_type]}
                                            </Badge>
                                            <Badge variant="outline">
                                                {alert.severity.toUpperCase()}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-gray-900 mb-2">{alert.message}</p>
                                        {alert.threshold_percentage && alert.current_percentage && (
                                            <p className="text-xs text-gray-600">
                                                Schwelle: {alert.threshold_percentage}% | Aktuell: {alert.current_percentage.toFixed(1)}%
                                            </p>
                                        )}
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => resolveMutation.mutate(alert.id)}
                                        className="flex-shrink-0"
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}