import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function ManualTimeEntry() {
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({
        project_id: '',
        task_id: '',
        date: new Date().toISOString().split('T')[0],
        start_time: '',
        end_time: '',
        duration_hours: '',
        description: ''
    });
    const queryClient = useQueryClient();

    useEffect(() => {
        base44.auth.me().then(setUser).catch(() => {});
    }, []);

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks'],
        queryFn: () => base44.entities.Task.list('-updated_date', 1000)
    });

    const filteredTasks = formData.project_id 
        ? tasks.filter(t => t.project_id === formData.project_id)
        : tasks;

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.TimeEntry.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['timeEntries']);
            toast.success('Zeiteintrag hinzugefügt');
            setFormData({
                project_id: '',
                task_id: '',
                date: new Date().toISOString().split('T')[0],
                start_time: '',
                end_time: '',
                duration_hours: '',
                description: ''
            });
        },
        onError: () => {
            toast.error('Fehler beim Hinzufügen');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!user || !formData.task_id) {
            toast.error('Bitte Task auswählen');
            return;
        }

        let durationMinutes;
        let startTime, endTime;

        if (formData.start_time && formData.end_time) {
            startTime = new Date(`${formData.date}T${formData.start_time}`);
            endTime = new Date(`${formData.date}T${formData.end_time}`);
            if (endTime <= startTime) {
                toast.error('Endzeit muss nach Startzeit liegen');
                return;
            }
            durationMinutes = Math.round((endTime - startTime) / 60000);
        } else if (formData.duration_hours) {
            const hours = parseFloat(formData.duration_hours);
            if (hours <= 0) {
                toast.error('Dauer muss größer als 0 sein');
                return;
            }
            durationMinutes = hours * 60;
            startTime = new Date(`${formData.date}T09:00:00`);
            endTime = new Date(startTime.getTime() + durationMinutes * 60000);
        } else {
            toast.error('Bitte Zeit-Eingabe ausfüllen');
            return;
        }

        createMutation.mutate({
            task_id: formData.task_id,
            project_id: formData.project_id || null,
            user_email: user.email,
            start_time: startTime.toISOString(),
            end_time: endTime.toISOString(),
            duration_minutes: durationMinutes,
            description: formData.description,
            is_manual: true
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Manuelle Zeiteingabe</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label>Projekt (optional)</Label>
                        <Select 
                            value={formData.project_id} 
                            onValueChange={(v) => setFormData({...formData, project_id: v, task_id: ''})}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Projekt wählen" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={null}>Kein Projekt</SelectItem>
                                {projects.map(p => (
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label>Task *</Label>
                        <Select value={formData.task_id} onValueChange={(v) => setFormData({...formData, task_id: v})}>
                            <SelectTrigger>
                                <SelectValue placeholder="Task wählen" />
                            </SelectTrigger>
                            <SelectContent>
                                {filteredTasks.map(t => (
                                    <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label>Datum</Label>
                        <Input
                            type="date"
                            value={formData.date}
                            onChange={(e) => setFormData({...formData, date: e.target.value})}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>Startzeit</Label>
                            <Input
                                type="time"
                                value={formData.start_time}
                                onChange={(e) => setFormData({...formData, start_time: e.target.value})}
                            />
                        </div>
                        <div>
                            <Label>Endzeit</Label>
                            <Input
                                type="time"
                                value={formData.end_time}
                                onChange={(e) => setFormData({...formData, end_time: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="text-center text-sm text-gray-500">
                        oder
                    </div>

                    <div>
                        <Label>Dauer (Stunden)</Label>
                        <Input
                            type="number"
                            step="0.25"
                            min="0"
                            value={formData.duration_hours}
                            onChange={(e) => setFormData({...formData, duration_hours: e.target.value})}
                            placeholder="z.B. 2.5"
                        />
                    </div>

                    <div>
                        <Label>Beschreibung</Label>
                        <Textarea
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            placeholder="Was wurde gemacht?"
                            rows={2}
                        />
                    </div>

                    <Button type="submit" className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Zeit hinzufügen
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}