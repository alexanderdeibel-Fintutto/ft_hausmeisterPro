import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Pencil, Trash2, Search, Filter, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import TimeEntryEditDialog from './TimeEntryEditDialog';

export default function TimeEntryList() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedProject, setSelectedProject] = useState('all');
    const [selectedUser, setSelectedUser] = useState('all');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [editingEntry, setEditingEntry] = useState(null);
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
        queryFn: () => base44.entities.Task.list('-updated_date', 1000)
    });

    const { data: users = [] } = useQuery({
        queryKey: ['users'],
        queryFn: () => base44.entities.User.list()
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.TimeEntry.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['timeEntries']);
            toast.success('Zeiteintrag gelöscht');
        }
    });

    const filteredEntries = timeEntries.filter(entry => {
        if (selectedProject !== 'all' && entry.project_id !== selectedProject) return false;
        if (selectedUser !== 'all' && entry.user_email !== selectedUser) return false;
        if (dateFrom && entry.start_time < dateFrom) return false;
        if (dateTo && entry.start_time > dateTo) return false;
        
        if (searchQuery) {
            const task = tasks.find(t => t.id === entry.task_id);
            const searchLower = searchQuery.toLowerCase();
            return (
                task?.title?.toLowerCase().includes(searchLower) ||
                entry.description?.toLowerCase().includes(searchLower) ||
                entry.user_email?.toLowerCase().includes(searchLower)
            );
        }
        
        return true;
    });

    const calculateRate = (entry) => {
        const user = users.find(u => u.email === entry.user_email);
        const project = projects.find(p => p.id === entry.project_id);
        return project?.hourly_rate || user?.hourly_rate || 50;
    };

    const totalHours = filteredEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
    const totalAmount = filteredEntries.reduce((sum, e) => {
        const rate = calculateRate(e);
        return sum + ((e.duration_minutes / 60) * rate);
    }, 0);

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="w-5 h-5" />
                        Filter & Suche
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                        <div>
                            <Label>Suche</Label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Task oder Beschreibung..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div>
                            <Label>Projekt</Label>
                            <Select value={selectedProject} onValueChange={setSelectedProject}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Alle Projekte</SelectItem>
                                    {projects.map(p => (
                                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label>Benutzer</Label>
                            <Select value={selectedUser} onValueChange={setSelectedUser}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Alle Benutzer</SelectItem>
                                    {users.map(u => (
                                        <SelectItem key={u.id} value={u.email}>{u.full_name || u.email}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label>Von</Label>
                            <Input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                            />
                        </div>
                        <div>
                            <Label>Bis</Label>
                            <Input
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex gap-4 p-4 bg-gray-50 rounded-lg">
                        <div>
                            <p className="text-sm text-gray-600">Gesamt Stunden</p>
                            <p className="text-2xl font-bold text-blue-600">{totalHours.toFixed(2)} h</p>
                        </div>
                        <div className="border-l pl-4">
                            <p className="text-sm text-gray-600">Gesamt Betrag</p>
                            <p className="text-2xl font-bold text-green-600">{totalAmount.toFixed(2)} €</p>
                        </div>
                        <div className="border-l pl-4">
                            <p className="text-sm text-gray-600">Einträge</p>
                            <p className="text-2xl font-bold text-gray-900">{filteredEntries.length}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Zeiteinträge</CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredEntries.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            Keine Zeiteinträge gefunden
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {filteredEntries.map(entry => {
                                const task = tasks.find(t => t.id === entry.task_id);
                                const project = projects.find(p => p.id === entry.project_id);
                                const user = users.find(u => u.email === entry.user_email);
                                const rate = calculateRate(entry);
                                const hours = entry.duration_minutes / 60;
                                const amount = hours * rate;

                                return (
                                    <div key={entry.id} className="p-4 border rounded-lg hover:bg-gray-50">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h4 className="font-semibold">{task?.title || 'Unbekannte Task'}</h4>
                                                    {entry.is_manual && (
                                                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                                                            Manuell
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-600 mb-2">
                                                    {project?.name} • {user?.full_name || entry.user_email}
                                                </p>
                                                {entry.description && (
                                                    <p className="text-sm text-gray-700 mb-2">{entry.description}</p>
                                                )}
                                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                                    <span>
                                                        {format(new Date(entry.start_time), 'dd.MM.yyyy HH:mm', { locale: de })}
                                                    </span>
                                                    {entry.end_time && (
                                                        <>
                                                            <span>→</span>
                                                            <span>
                                                                {format(new Date(entry.end_time), 'HH:mm', { locale: de })}
                                                            </span>
                                                        </>
                                                    )}
                                                    <span>•</span>
                                                    <span className="font-medium text-blue-600">
                                                        {hours.toFixed(2)} h
                                                    </span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1 text-green-600 font-medium">
                                                        <DollarSign className="w-3 h-3" />
                                                        {amount.toFixed(2)} € ({rate} €/h)
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => setEditingEntry(entry)}
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => {
                                                        if (confirm('Möchten Sie diesen Zeiteintrag wirklich löschen?')) {
                                                            deleteMutation.mutate(entry.id);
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

            {editingEntry && (
                <TimeEntryEditDialog
                    entry={editingEntry}
                    onClose={() => setEditingEntry(null)}
                />
            )}
        </div>
    );
}