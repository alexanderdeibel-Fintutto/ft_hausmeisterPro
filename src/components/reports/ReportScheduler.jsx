import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Calendar, Clock, Mail, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function ReportScheduler() {
    const [formData, setFormData] = useState({
        report_template_id: '',
        name: '',
        schedule_type: 'weekly',
        day_of_week: 1,
        day_of_month: 1,
        time: '09:00',
        recipients: '',
        format: 'email'
    });
    const [user, setUser] = useState(null);
    const queryClient = useQueryClient();

    React.useEffect(() => {
        base44.auth.me().then(setUser);
    }, []);

    const { data: templates = [] } = useQuery({
        queryKey: ['reportTemplates'],
        queryFn: () => base44.entities.ReportTemplate.list('-created_date', 100)
    });

    const { data: schedules = [] } = useQuery({
        queryKey: ['scheduledReports'],
        queryFn: () => base44.entities.ScheduledReport.list('-created_date', 100)
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.ScheduledReport.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['scheduledReports']);
            toast.success('Report-Zeitplan erstellt');
            setFormData({
                report_template_id: '',
                name: '',
                schedule_type: 'weekly',
                day_of_week: 1,
                day_of_month: 1,
                time: '09:00',
                recipients: '',
                format: 'email'
            });
        }
    });

    const toggleMutation = useMutation({
        mutationFn: ({ id, is_active }) => base44.entities.ScheduledReport.update(id, { is_active }),
        onSuccess: () => {
            queryClient.invalidateQueries(['scheduledReports']);
            toast.success('Status aktualisiert');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.ScheduledReport.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['scheduledReports']);
            toast.success('Zeitplan gelöscht');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!user) return;

        const recipientsList = formData.recipients.split(',').map(e => e.trim()).filter(e => e);
        if (recipientsList.length === 0) {
            toast.error('Bitte mindestens einen Empfänger angeben');
            return;
        }

        const scheduleConfig = {};
        if (formData.schedule_type === 'weekly') {
            scheduleConfig.day_of_week = parseInt(formData.day_of_week);
        } else if (formData.schedule_type === 'monthly') {
            scheduleConfig.day_of_month = parseInt(formData.day_of_month);
        }
        scheduleConfig.time = formData.time;

        createMutation.mutate({
            report_template_id: formData.report_template_id,
            name: formData.name,
            schedule_type: formData.schedule_type,
            schedule_config: scheduleConfig,
            recipients: recipientsList,
            format: formData.format,
            created_by_email: user.email,
            is_active: true
        });
    };

    const getScheduleDescription = (schedule) => {
        let desc = '';
        if (schedule.schedule_type === 'daily') {
            desc = 'Täglich';
        } else if (schedule.schedule_type === 'weekly') {
            const days = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
            desc = `Wöchentlich am ${days[schedule.schedule_config?.day_of_week || 0]}`;
        } else if (schedule.schedule_type === 'monthly') {
            desc = `Monatlich am ${schedule.schedule_config?.day_of_month || 1}.`;
        }
        if (schedule.schedule_config?.time) {
            desc += ` um ${schedule.schedule_config.time} Uhr`;
        }
        return desc;
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Report-Zeitplan erstellen
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label>Report-Template *</Label>
                            <Select value={formData.report_template_id} onValueChange={(v) => setFormData({...formData, report_template_id: v})}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Template wählen" />
                                </SelectTrigger>
                                <SelectContent>
                                    {templates.map(t => (
                                        <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <Label>Zeitplan-Name *</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                placeholder="z.B. Wöchentlicher Management-Report"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Häufigkeit</Label>
                                <Select value={formData.schedule_type} onValueChange={(v) => setFormData({...formData, schedule_type: v})}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="daily">Täglich</SelectItem>
                                        <SelectItem value="weekly">Wöchentlich</SelectItem>
                                        <SelectItem value="monthly">Monatlich</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>Uhrzeit</Label>
                                <Input
                                    type="time"
                                    value={formData.time}
                                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                                />
                            </div>
                        </div>

                        {formData.schedule_type === 'weekly' && (
                            <div>
                                <Label>Wochentag</Label>
                                <Select value={formData.day_of_week.toString()} onValueChange={(v) => setFormData({...formData, day_of_week: v})}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">Montag</SelectItem>
                                        <SelectItem value="2">Dienstag</SelectItem>
                                        <SelectItem value="3">Mittwoch</SelectItem>
                                        <SelectItem value="4">Donnerstag</SelectItem>
                                        <SelectItem value="5">Freitag</SelectItem>
                                        <SelectItem value="6">Samstag</SelectItem>
                                        <SelectItem value="0">Sonntag</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        {formData.schedule_type === 'monthly' && (
                            <div>
                                <Label>Tag des Monats</Label>
                                <Input
                                    type="number"
                                    min="1"
                                    max="31"
                                    value={formData.day_of_month}
                                    onChange={(e) => setFormData({...formData, day_of_month: e.target.value})}
                                />
                            </div>
                        )}

                        <div>
                            <Label>Empfänger (E-Mails, durch Komma getrennt) *</Label>
                            <Input
                                value={formData.recipients}
                                onChange={(e) => setFormData({...formData, recipients: e.target.value})}
                                placeholder="email1@example.com, email2@example.com"
                                required
                            />
                        </div>

                        <div>
                            <Label>Format</Label>
                            <Select value={formData.format} onValueChange={(v) => setFormData({...formData, format: v})}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="email">E-Mail (HTML)</SelectItem>
                                    <SelectItem value="pdf">PDF-Anhang</SelectItem>
                                    <SelectItem value="csv">CSV-Anhang</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <Button type="submit" className="w-full">
                            <Clock className="w-4 h-4 mr-2" />
                            Zeitplan erstellen
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Aktive Zeitpläne</CardTitle>
                </CardHeader>
                <CardContent>
                    {schedules.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">Keine Zeitpläne erstellt</p>
                    ) : (
                        <div className="space-y-3">
                            {schedules.map(schedule => {
                                const template = templates.find(t => t.id === schedule.report_template_id);
                                return (
                                    <div key={schedule.id} className="p-4 border rounded-lg">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h4 className="font-semibold">{schedule.name}</h4>
                                                    <Badge variant={schedule.is_active ? 'default' : 'secondary'}>
                                                        {schedule.is_active ? 'Aktiv' : 'Inaktiv'}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-gray-600 mb-2">
                                                    Template: {template?.name || 'Unbekannt'}
                                                </p>
                                                <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="w-4 h-4" />
                                                        {getScheduleDescription(schedule)}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Mail className="w-4 h-4" />
                                                        {schedule.recipients?.length || 0} Empfänger
                                                    </span>
                                                </div>
                                                {schedule.last_sent && (
                                                    <p className="text-xs text-gray-500 mt-2">
                                                        Zuletzt gesendet: {format(new Date(schedule.last_sent), 'dd.MM.yyyy HH:mm', { locale: de })}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex gap-2">
                                                <Switch
                                                    checked={schedule.is_active}
                                                    onCheckedChange={(checked) => toggleMutation.mutate({ id: schedule.id, is_active: checked })}
                                                />
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => {
                                                        if (confirm('Zeitplan wirklich löschen?')) {
                                                            deleteMutation.mutate(schedule.id);
                                                        }
                                                    }}
                                                >
                                                    <Trash2 className="w-4 h-4 text-red-500" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}