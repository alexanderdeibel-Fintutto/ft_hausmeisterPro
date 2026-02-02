import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Trash2, Flag } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

export default function MilestoneManager({ project, milestones }) {
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        project_id: project.id,
        title: '',
        description: '',
        target_date: '',
        status: 'pending',
        order: milestones.length
    });

    const queryClient = useQueryClient();

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.Milestone.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['milestones']);
            setShowForm(false);
            setFormData({
                project_id: project.id,
                title: '',
                description: '',
                target_date: '',
                status: 'pending',
                order: milestones.length + 1
            });
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Milestone.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['milestones']);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Milestone.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['milestones']);
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        createMutation.mutate(formData);
    };

    const statusColors = {
        pending: 'bg-gray-100 text-gray-800',
        in_progress: 'bg-blue-100 text-blue-800',
        completed: 'bg-green-100 text-green-800',
        missed: 'bg-red-100 text-red-800'
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                    <Flag className="w-5 h-5" />
                    Meilensteine
                </CardTitle>
                <Button size="sm" onClick={() => setShowForm(!showForm)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Meilenstein
                </Button>
            </CardHeader>
            <CardContent className="space-y-4">
                {showForm && (
                    <form onSubmit={handleSubmit} className="space-y-3 p-4 border rounded-lg bg-gray-50">
                        <div>
                            <Label>Titel</Label>
                            <Input
                                value={formData.title}
                                onChange={(e) => setFormData({...formData, title: e.target.value})}
                                placeholder="z.B. Alpha Release"
                                required
                            />
                        </div>
                        <div>
                            <Label>Beschreibung</Label>
                            <Textarea
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                                placeholder="Details zum Meilenstein..."
                                rows={2}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <Label>Zieldatum</Label>
                                <Input
                                    type="date"
                                    value={formData.target_date}
                                    onChange={(e) => setFormData({...formData, target_date: e.target.value})}
                                    required
                                />
                            </div>
                            <div>
                                <Label>Status</Label>
                                <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">Ausstehend</SelectItem>
                                        <SelectItem value="in_progress">In Bearbeitung</SelectItem>
                                        <SelectItem value="completed">Abgeschlossen</SelectItem>
                                        <SelectItem value="missed">Verfehlt</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)}>
                                Abbrechen
                            </Button>
                            <Button type="submit" size="sm">Hinzufügen</Button>
                        </div>
                    </form>
                )}

                <div className="space-y-2">
                    {milestones.sort((a, b) => new Date(a.target_date) - new Date(b.target_date)).map(milestone => (
                        <div key={milestone.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-medium">{milestone.title}</h4>
                                    <Badge className={statusColors[milestone.status]}>
                                        {milestone.status === 'pending' && 'Ausstehend'}
                                        {milestone.status === 'in_progress' && 'In Bearbeitung'}
                                        {milestone.status === 'completed' && 'Abgeschlossen'}
                                        {milestone.status === 'missed' && 'Verfehlt'}
                                    </Badge>
                                </div>
                                {milestone.description && (
                                    <p className="text-sm text-gray-600 mb-1">{milestone.description}</p>
                                )}
                                <p className="text-xs text-gray-500">
                                    Zieldatum: {format(parseISO(milestone.target_date), 'dd.MM.yyyy', { locale: de })}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Select 
                                    value={milestone.status} 
                                    onValueChange={(value) => updateMutation.mutate({ id: milestone.id, data: { status: value } })}
                                >
                                    <SelectTrigger className="w-32 h-8 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">Ausstehend</SelectItem>
                                        <SelectItem value="in_progress">In Bearb.</SelectItem>
                                        <SelectItem value="completed">Erledigt</SelectItem>
                                        <SelectItem value="missed">Verfehlt</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => deleteMutation.mutate(milestone.id)}
                                >
                                    <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                            </div>
                        </div>
                    ))}
                    {milestones.length === 0 && !showForm && (
                        <div className="text-center text-sm text-gray-500 py-8">
                            Keine Meilensteine vorhanden. Fügen Sie den ersten hinzu!
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}