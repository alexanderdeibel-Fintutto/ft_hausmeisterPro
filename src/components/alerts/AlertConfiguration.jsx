import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { 
    Bell, BellOff, Settings, Mail, Smartphone, Save, Plus, 
    Trash2, AlertTriangle, Clock, Target, DollarSign, TrendingUp,
    Users, Calendar
} from 'lucide-react';
import { toast } from 'sonner';

const ALERT_TYPES = [
    {
        type: 'overdue_tasks',
        label: 'Überfällige Tasks',
        icon: Clock,
        description: 'Benachrichtigung bei überfälligen Tasks',
        defaultThreshold: { overdue_task_count: 1 }
    },
    {
        type: 'deadline_approaching',
        label: 'Bevorstehende Deadlines',
        icon: Calendar,
        description: 'Warnung vor nahenden Fristen',
        defaultThreshold: { days_before_deadline: 2 }
    },
    {
        type: 'budget_risk',
        label: 'Budget-Risiken',
        icon: DollarSign,
        description: 'Warnung bei Budgetüberschreitungen',
        defaultThreshold: { budget_percentage: 80 }
    },
    {
        type: 'unusual_time',
        label: 'Ungewöhnliche Zeitaufwände',
        icon: TrendingUp,
        description: 'Erkennung abweichender Arbeitsmuster',
        defaultThreshold: { time_deviation_percentage: 50 }
    },
    {
        type: 'high_priority_task',
        label: 'High-Priority Tasks',
        icon: AlertTriangle,
        description: 'Benachrichtigung bei wichtigen Tasks',
        defaultThreshold: {}
    },
    {
        type: 'project_delay',
        label: 'Projektverzögerungen',
        icon: Target,
        description: 'Warnung bei Projektverzug',
        defaultThreshold: {}
    },
    {
        type: 'team_performance',
        label: 'Team-Performance',
        icon: Users,
        description: 'Updates zur Team-Leistung',
        defaultThreshold: {}
    }
];

const CHANNELS = [
    { value: 'in_app', label: 'In-App', icon: Bell },
    { value: 'email', label: 'E-Mail', icon: Mail },
    { value: 'push', label: 'Push', icon: Smartphone }
];

export default function AlertConfiguration() {
    const [editingAlert, setEditingAlert] = useState(null);
    const queryClient = useQueryClient();

    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me()
    });

    const { data: alertConfigs = [], isLoading } = useQuery({
        queryKey: ['alertConfigs', user?.email],
        queryFn: () => base44.entities.AlertConfig.filter({ user_email: user.email }),
        enabled: !!user
    });

    const createMutation = useMutation({
        mutationFn: (config) => base44.entities.AlertConfig.create(config),
        onSuccess: () => {
            queryClient.invalidateQueries(['alertConfigs']);
            toast.success('Alert-Konfiguration erstellt');
            setEditingAlert(null);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.AlertConfig.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['alertConfigs']);
            toast.success('Alert-Konfiguration aktualisiert');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.AlertConfig.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['alertConfigs']);
            toast.success('Alert-Konfiguration gelöscht');
        }
    });

    const handleToggle = (config) => {
        updateMutation.mutate({
            id: config.id,
            data: { ...config, is_enabled: !config.is_enabled }
        });
    };

    const handleAddAlert = (alertType) => {
        const typeConfig = ALERT_TYPES.find(t => t.type === alertType.type);
        setEditingAlert({
            alert_type: alertType.type,
            is_enabled: true,
            threshold_config: typeConfig.defaultThreshold,
            notification_channels: ['in_app'],
            frequency: 'immediate',
            min_priority: 'medium',
            additional_recipients: []
        });
    };

    const handleSaveEditing = () => {
        if (!editingAlert) return;

        const config = {
            user_email: user.email,
            ...editingAlert
        };

        if (editingAlert.id) {
            updateMutation.mutate({ id: editingAlert.id, data: config });
        } else {
            createMutation.mutate(config);
        }
    };

    const getConfigForType = (type) => {
        return alertConfigs.find(c => c.alert_type === type);
    };

    const availableAlertTypes = ALERT_TYPES.filter(
        type => !alertConfigs.some(c => c.alert_type === type.type)
    );

    if (isLoading) {
        return <div className="p-6 text-center">Lade Konfigurationen...</div>;
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Settings className="w-5 h-5" />
                        Alert-Konfigurationen
                    </CardTitle>
                    <CardDescription>
                        Konfigurieren Sie intelligente Benachrichtigungen mit KI-basierter Priorisierung
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {alertConfigs.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p>Keine Alert-Konfigurationen vorhanden</p>
                            <p className="text-sm">Fügen Sie Ihre ersten Alerts hinzu</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {ALERT_TYPES.map(alertType => {
                                const config = getConfigForType(alertType.type);
                                const Icon = alertType.icon;

                                return (
                                    <div 
                                        key={alertType.type}
                                        className={`p-4 border rounded-lg ${config?.is_enabled ? 'bg-blue-50 border-blue-200' : 'bg-gray-50'}`}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <Icon className="w-5 h-5 text-blue-600" />
                                                    <div>
                                                        <h4 className="font-semibold">{alertType.label}</h4>
                                                        <p className="text-sm text-gray-600">{alertType.description}</p>
                                                    </div>
                                                </div>

                                                {config && (
                                                    <div className="flex flex-wrap gap-2 mt-3">
                                                        <Badge className="bg-gray-100 text-gray-800">
                                                            {config.frequency === 'immediate' ? 'Sofort' : 
                                                             config.frequency === 'daily_digest' ? 'Täglich' : 'Wöchentlich'}
                                                        </Badge>
                                                        <Badge className="bg-purple-100 text-purple-800">
                                                            Min. {config.min_priority}
                                                        </Badge>
                                                        {config.notification_channels?.map(ch => {
                                                            const channel = CHANNELS.find(c => c.value === ch);
                                                            const ChannelIcon = channel?.icon;
                                                            return (
                                                                <Badge key={ch} className="bg-blue-100 text-blue-800">
                                                                    {ChannelIcon && <ChannelIcon className="w-3 h-3 mr-1" />}
                                                                    {channel?.label}
                                                                </Badge>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {config ? (
                                                    <>
                                                        <Switch
                                                            checked={config.is_enabled}
                                                            onCheckedChange={() => handleToggle(config)}
                                                        />
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => setEditingAlert(config)}
                                                        >
                                                            <Settings className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => deleteMutation.mutate(config.id)}
                                                        >
                                                            <Trash2 className="w-4 h-4 text-red-600" />
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleAddAlert(alertType)}
                                                    >
                                                        <Plus className="w-4 h-4 mr-1" />
                                                        Aktivieren
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Alert-Editor */}
            {editingAlert && (
                <Card className="border-blue-200">
                    <CardHeader>
                        <CardTitle className="text-base">
                            {editingAlert.id ? 'Alert bearbeiten' : 'Alert hinzufügen'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <Label>Häufigkeit</Label>
                                <Select
                                    value={editingAlert.frequency}
                                    onValueChange={(value) => setEditingAlert({...editingAlert, frequency: value})}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="immediate">Sofort</SelectItem>
                                        <SelectItem value="daily_digest">Täglich zusammengefasst</SelectItem>
                                        <SelectItem value="weekly_digest">Wöchentlich zusammengefasst</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label>Mindestpriorität</Label>
                                <Select
                                    value={editingAlert.min_priority}
                                    onValueChange={(value) => setEditingAlert({...editingAlert, min_priority: value})}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Niedrig</SelectItem>
                                        <SelectItem value="medium">Mittel</SelectItem>
                                        <SelectItem value="high">Hoch</SelectItem>
                                        <SelectItem value="critical">Kritisch</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div>
                            <Label className="mb-2 block">Benachrichtigungskanäle</Label>
                            <div className="flex gap-4">
                                {CHANNELS.map(channel => {
                                    const Icon = channel.icon;
                                    return (
                                        <div key={channel.value} className="flex items-center gap-2">
                                            <Checkbox
                                                checked={editingAlert.notification_channels?.includes(channel.value)}
                                                onCheckedChange={(checked) => {
                                                    const channels = editingAlert.notification_channels || [];
                                                    setEditingAlert({
                                                        ...editingAlert,
                                                        notification_channels: checked
                                                            ? [...channels, channel.value]
                                                            : channels.filter(c => c !== channel.value)
                                                    });
                                                }}
                                            />
                                            <Icon className="w-4 h-4" />
                                            <span className="text-sm">{channel.label}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Schwellenwerte basierend auf Alert-Typ */}
                        {editingAlert.alert_type === 'overdue_tasks' && (
                            <div>
                                <Label>Anzahl überfälliger Tasks</Label>
                                <Input
                                    type="number"
                                    value={editingAlert.threshold_config?.overdue_task_count || 1}
                                    onChange={(e) => setEditingAlert({
                                        ...editingAlert,
                                        threshold_config: {
                                            ...editingAlert.threshold_config,
                                            overdue_task_count: parseInt(e.target.value)
                                        }
                                    })}
                                />
                            </div>
                        )}

                        {editingAlert.alert_type === 'deadline_approaching' && (
                            <div>
                                <Label>Tage vor Deadline</Label>
                                <Input
                                    type="number"
                                    value={editingAlert.threshold_config?.days_before_deadline || 2}
                                    onChange={(e) => setEditingAlert({
                                        ...editingAlert,
                                        threshold_config: {
                                            ...editingAlert.threshold_config,
                                            days_before_deadline: parseInt(e.target.value)
                                        }
                                    })}
                                />
                            </div>
                        )}

                        {editingAlert.alert_type === 'budget_risk' && (
                            <div>
                                <Label>Budget-Schwellenwert (%)</Label>
                                <Input
                                    type="number"
                                    value={editingAlert.threshold_config?.budget_percentage || 80}
                                    onChange={(e) => setEditingAlert({
                                        ...editingAlert,
                                        threshold_config: {
                                            ...editingAlert.threshold_config,
                                            budget_percentage: parseInt(e.target.value)
                                        }
                                    })}
                                />
                            </div>
                        )}

                        {editingAlert.alert_type === 'unusual_time' && (
                            <div>
                                <Label>Zeitabweichung (%)</Label>
                                <Input
                                    type="number"
                                    value={editingAlert.threshold_config?.time_deviation_percentage || 50}
                                    onChange={(e) => setEditingAlert({
                                        ...editingAlert,
                                        threshold_config: {
                                            ...editingAlert.threshold_config,
                                            time_deviation_percentage: parseInt(e.target.value)
                                        }
                                    })}
                                />
                            </div>
                        )}

                        <div className="flex gap-2 pt-4">
                            <Button onClick={handleSaveEditing} disabled={createMutation.isPending || updateMutation.isPending}>
                                <Save className="w-4 h-4 mr-2" />
                                Speichern
                            </Button>
                            <Button variant="outline" onClick={() => setEditingAlert(null)}>
                                Abbrechen
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}