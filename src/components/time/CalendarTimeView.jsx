import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Edit2, Trash2 } from 'lucide-react';
import { format, startOfWeek, addDays, addWeeks, subWeeks, isSameDay, parseISO, setHours, setMinutes } from 'date-fns';
import { de } from 'date-fns/locale';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export default function CalendarTimeView() {
    const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
    const [draggedEntry, setDraggedEntry] = useState(null);
    const [editingEntry, setEditingEntry] = useState(null);
    const [editForm, setEditForm] = useState({});

    const queryClient = useQueryClient();

    const { data: timeEntries = [] } = useQuery({
        queryKey: ['timeEntries'],
        queryFn: () => base44.entities.TimeEntry.list('-start_time', 1000)
    });

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks'],
        queryFn: () => base44.entities.Task.list()
    });

    const updateEntryMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.TimeEntry.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['timeEntries'] });
            toast.success('Zeiteintrag aktualisiert');
            setEditingEntry(null);
        },
        onError: () => toast.error('Fehler beim Aktualisieren')
    });

    const deleteEntryMutation = useMutation({
        mutationFn: (id) => base44.entities.TimeEntry.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['timeEntries'] });
            toast.success('Zeiteintrag gelöscht');
        },
        onError: () => toast.error('Fehler beim Löschen')
    });

    // Wochentage generieren
    const weekDays = useMemo(() => {
        return Array.from({ length: 7 }, (_, i) => addDays(currentWeek, i));
    }, [currentWeek]);

    // Zeitslots (6-22 Uhr)
    const timeSlots = useMemo(() => {
        return Array.from({ length: 16 }, (_, i) => i + 6);
    }, []);

    // Einträge für aktuelle Woche
    const weekEntries = useMemo(() => {
        return timeEntries.filter(entry => {
            const entryDate = parseISO(entry.start_time);
            return weekDays.some(day => isSameDay(day, entryDate));
        });
    }, [timeEntries, weekDays]);

    // Position und Größe berechnen
    const getEntryStyle = (entry) => {
        const startTime = parseISO(entry.start_time);
        const startHour = startTime.getHours();
        const startMinute = startTime.getMinutes();
        
        const topPercent = ((startHour - 6 + startMinute / 60) / 16) * 100;
        const heightPercent = (entry.duration_minutes / 60 / 16) * 100;

        const project = projects.find(p => p.id === entry.project_id);
        const color = project?.color || '#3b82f6';

        return {
            top: `${topPercent}%`,
            height: `${Math.max(heightPercent, 2)}%`,
            backgroundColor: color,
            opacity: 0.85
        };
    };

    // Drag-Start
    const handleDragStart = (e, entry) => {
        setDraggedEntry(entry);
        e.dataTransfer.effectAllowed = 'move';
    };

    // Drag-Over
    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    // Drop
    const handleDrop = (e, day, hour) => {
        e.preventDefault();
        if (!draggedEntry) return;

        const newStartTime = setMinutes(setHours(day, hour), 0);
        
        updateEntryMutation.mutate({
            id: draggedEntry.id,
            data: {
                ...draggedEntry,
                start_time: newStartTime.toISOString()
            }
        });

        setDraggedEntry(null);
    };

    // Eintrag bearbeiten
    const openEditDialog = (entry) => {
        const project = projects.find(p => p.id === entry.project_id);
        const task = tasks.find(t => t.id === entry.task_id);
        
        setEditingEntry(entry);
        setEditForm({
            project_id: entry.project_id,
            task_id: entry.task_id,
            description: entry.description || '',
            duration_minutes: entry.duration_minutes,
            start_time: entry.start_time
        });
    };

    const saveEdit = () => {
        updateEntryMutation.mutate({
            id: editingEntry.id,
            data: editForm
        });
    };

    const deleteEntry = () => {
        if (window.confirm('Möchten Sie diesen Eintrag wirklich löschen?')) {
            deleteEntryMutation.mutate(editingEntry.id);
            setEditingEntry(null);
        }
    };

    const projectTasks = useMemo(() => {
        return tasks.filter(t => t.project_id === editForm.project_id);
    }, [tasks, editForm.project_id]);

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <CalendarIcon className="w-6 h-6 text-blue-600" />
                            Kalenderansicht
                        </CardTitle>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}>
                                <ChevronLeft className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => setCurrentWeek(startOfWeek(new Date(), { weekStartsOn: 1 }))}>
                                Heute
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}>
                                <ChevronRight className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                        {format(weekDays[0], 'dd. MMM', { locale: de })} - {format(weekDays[6], 'dd. MMM yyyy', { locale: de })}
                    </p>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <div className="min-w-[900px] border rounded-lg">
                            {/* Header mit Wochentagen */}
                            <div className="grid grid-cols-8 border-b bg-gray-50">
                                <div className="p-2 text-sm font-medium text-gray-600 border-r">Zeit</div>
                                {weekDays.map((day, idx) => (
                                    <div 
                                        key={idx} 
                                        className={`p-2 text-center border-r last:border-r-0 ${isSameDay(day, new Date()) ? 'bg-blue-50' : ''}`}
                                    >
                                        <div className="text-xs text-gray-500 uppercase">
                                            {format(day, 'EEE', { locale: de })}
                                        </div>
                                        <div className={`text-lg font-semibold ${isSameDay(day, new Date()) ? 'text-blue-600' : 'text-gray-900'}`}>
                                            {format(day, 'd')}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Zeitslots */}
                            <div className="grid grid-cols-8">
                                {/* Zeit-Spalte */}
                                <div className="border-r">
                                    {timeSlots.map(hour => (
                                        <div key={hour} className="h-16 p-2 text-xs text-gray-500 border-b">
                                            {String(hour).padStart(2, '0')}:00
                                        </div>
                                    ))}
                                </div>

                                {/* Tage */}
                                {weekDays.map((day, dayIdx) => (
                                    <div key={dayIdx} className="relative border-r last:border-r-0">
                                        {timeSlots.map(hour => (
                                            <div
                                                key={hour}
                                                className="h-16 border-b hover:bg-blue-50 cursor-pointer transition-colors"
                                                onDragOver={handleDragOver}
                                                onDrop={(e) => handleDrop(e, day, hour)}
                                            />
                                        ))}

                                        {/* Zeiteinträge */}
                                        <div className="absolute inset-0 pointer-events-none">
                                            {weekEntries
                                                .filter(entry => isSameDay(parseISO(entry.start_time), day))
                                                .map(entry => {
                                                    const style = getEntryStyle(entry);
                                                    const project = projects.find(p => p.id === entry.project_id);
                                                    const task = tasks.find(t => t.id === entry.task_id);

                                                    return (
                                                        <div
                                                            key={entry.id}
                                                            draggable
                                                            onDragStart={(e) => handleDragStart(e, entry)}
                                                            onClick={() => openEditDialog(entry)}
                                                            className="absolute left-0 right-0 mx-1 rounded-md border-2 border-white cursor-move pointer-events-auto hover:shadow-lg transition-shadow overflow-hidden"
                                                            style={style}
                                                        >
                                                            <div className="p-2 text-white text-xs h-full overflow-hidden">
                                                                <div className="font-semibold truncate">
                                                                    {project?.name || 'Unbekanntes Projekt'}
                                                                </div>
                                                                {task && (
                                                                    <div className="truncate opacity-90">
                                                                        {task.title}
                                                                    </div>
                                                                )}
                                                                <div className="flex items-center gap-1 mt-1 opacity-90">
                                                                    <Clock className="w-3 h-3" />
                                                                    <span>{(entry.duration_minutes / 60).toFixed(1)}h</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-900">
                            <strong>Tipp:</strong> Ziehen Sie Zeiteinträge per Drag & Drop, um sie zu verschieben. Klicken Sie auf einen Eintrag, um ihn zu bearbeiten.
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Bearbeitungs-Dialog */}
            <Dialog open={!!editingEntry} onOpenChange={() => setEditingEntry(null)}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Zeiteintrag bearbeiten</DialogTitle>
                    </DialogHeader>
                    {editingEntry && (
                        <div className="space-y-4">
                            <div>
                                <Label>Projekt</Label>
                                <Select 
                                    value={editForm.project_id} 
                                    onValueChange={(val) => setEditForm({ ...editForm, project_id: val, task_id: '' })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {projects.map(p => (
                                            <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label>Task</Label>
                                <Select 
                                    value={editForm.task_id} 
                                    onValueChange={(val) => setEditForm({ ...editForm, task_id: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {projectTasks.map(t => (
                                            <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label>Dauer (Minuten)</Label>
                                <Input
                                    type="number"
                                    value={editForm.duration_minutes}
                                    onChange={(e) => setEditForm({ ...editForm, duration_minutes: parseInt(e.target.value) })}
                                />
                            </div>

                            <div>
                                <Label>Beschreibung</Label>
                                <Textarea
                                    value={editForm.description}
                                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                    rows={3}
                                />
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="destructive" onClick={deleteEntry}>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Löschen
                        </Button>
                        <Button onClick={saveEdit}>
                            <Edit2 className="w-4 h-4 mr-2" />
                            Speichern
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}