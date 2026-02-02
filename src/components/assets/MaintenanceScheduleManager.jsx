import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Calendar, Clock, RefreshCw } from 'lucide-react';

export default function MaintenanceScheduleManager({ asset }) {
    const queryClient = useQueryClient();
    const [schedule, setSchedule] = useState({
        maintenance_recurrence_enabled: asset?.maintenance_recurrence_enabled || false,
        maintenance_recurrence_type: asset?.maintenance_recurrence_type || 'monthly',
        maintenance_reminder_days: asset?.maintenance_reminder_days || 7,
        next_maintenance_date: asset?.next_maintenance_date || ''
    });

    const recurrenceLabels = {
        daily: 'Täglich',
        weekly: 'Wöchentlich',
        monthly: 'Monatlich',
        quarterly: 'Quartalsweise',
        semi_annual: 'Halbjährlich',
        annual: 'Jährlich'
    };

    const calculateNextDate = (type) => {
        const today = new Date();
        let nextDate = new Date(today);

        switch (type) {
            case 'daily':
                nextDate.setDate(today.getDate() + 1);
                break;
            case 'weekly':
                nextDate.setDate(today.getDate() + 7);
                break;
            case 'monthly':
                nextDate.setMonth(today.getMonth() + 1);
                break;
            case 'quarterly':
                nextDate.setMonth(today.getMonth() + 3);
                break;
            case 'semi_annual':
                nextDate.setMonth(today.getMonth() + 6);
                break;
            case 'annual':
                nextDate.setFullYear(today.getFullYear() + 1);
                break;
        }

        return nextDate.toISOString().split('T')[0];
    };

    const updateMutation = useMutation({
        mutationFn: async (data) => {
            return await base44.entities.Asset.update(asset.id, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['asset', asset.id] });
            toast.success('Wartungsplan aktualisiert');
        },
        onError: (error) => {
            toast.error('Fehler: ' + error.message);
        }
    });

    const handleSave = () => {
        updateMutation.mutate(schedule);
    };

    const handleRecurrenceChange = (enabled) => {
        const newSchedule = {
            ...schedule,
            maintenance_recurrence_enabled: enabled
        };

        if (enabled && !schedule.next_maintenance_date) {
            newSchedule.next_maintenance_date = calculateNextDate(schedule.maintenance_recurrence_type);
        }

        setSchedule(newSchedule);
    };

    const handleRecurrenceTypeChange = (type) => {
        setSchedule({
            ...schedule,
            maintenance_recurrence_type: type,
            next_maintenance_date: calculateNextDate(type)
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <RefreshCw className="w-5 h-5" />
                    Wartungsplan
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <Label className="text-base">Automatische Wartung</Label>
                        <p className="text-sm text-gray-500">
                            Wiederkehrende Wartungen aktivieren
                        </p>
                    </div>
                    <Switch
                        checked={schedule.maintenance_recurrence_enabled}
                        onCheckedChange={handleRecurrenceChange}
                    />
                </div>

                {schedule.maintenance_recurrence_enabled && (
                    <>
                        <div className="space-y-2">
                            <Label>Wartungsintervall</Label>
                            <Select 
                                value={schedule.maintenance_recurrence_type} 
                                onValueChange={handleRecurrenceTypeChange}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(recurrenceLabels).map(([value, label]) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                Nächste Wartung
                            </Label>
                            <Input
                                type="date"
                                value={schedule.next_maintenance_date}
                                onChange={(e) => setSchedule({...schedule, next_maintenance_date: e.target.value})}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                Erinnerung (Tage vorher)
                            </Label>
                            <Input
                                type="number"
                                min="1"
                                max="30"
                                value={schedule.maintenance_reminder_days}
                                onChange={(e) => setSchedule({...schedule, maintenance_reminder_days: parseInt(e.target.value)})}
                            />
                            <p className="text-xs text-gray-500">
                                Benachrichtigung {schedule.maintenance_reminder_days} Tage vor Wartungstermin
                            </p>
                        </div>
                    </>
                )}

                <Button 
                    onClick={handleSave} 
                    disabled={updateMutation.isPending}
                    className="w-full"
                >
                    {updateMutation.isPending ? 'Wird gespeichert...' : 'Wartungsplan speichern'}
                </Button>
            </CardContent>
        </Card>
    );
}