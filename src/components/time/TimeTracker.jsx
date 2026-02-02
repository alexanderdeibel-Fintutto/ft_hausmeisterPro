import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Play, Pause, Clock } from 'lucide-react';

export default function TimeTracker() {
    const [isRunning, setIsRunning] = useState(false);
    const [startTime, setStartTime] = useState(null);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [user, setUser] = useState(null);
    const [selectedProject, setSelectedProject] = useState('');
    const [selectedTask, setSelectedTask] = useState('');
    const [description, setDescription] = useState('');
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

    const filteredTasks = selectedProject 
        ? tasks.filter(t => t.project_id === selectedProject)
        : tasks;

    const { data: activeEntry } = useQuery({
        queryKey: ['activeTimeEntry', user?.email],
        queryFn: async () => {
            if (!user) return null;
            const entries = await base44.entities.TimeEntry.filter({
                user_email: user.email,
                end_time: null
            });
            return entries[0] || null;
        },
        enabled: !!user
    });

    useEffect(() => {
        if (activeEntry) {
            setIsRunning(true);
            setStartTime(new Date(activeEntry.start_time));
            const elapsed = Math.floor((Date.now() - new Date(activeEntry.start_time)) / 1000);
            setElapsedSeconds(elapsed);
        }
    }, [activeEntry]);

    useEffect(() => {
        let interval;
        if (isRunning) {
            interval = setInterval(() => {
                setElapsedSeconds(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isRunning]);

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.TimeEntry.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['activeTimeEntry']);
            queryClient.invalidateQueries(['timeEntries']);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.TimeEntry.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['activeTimeEntry']);
            queryClient.invalidateQueries(['timeEntries']);
        }
    });

    const handleStart = () => {
        if (!user || !selectedTask) return;
        const now = new Date();
        setStartTime(now);
        setElapsedSeconds(0);
        setIsRunning(true);
        
        createMutation.mutate({
            task_id: selectedTask,
            project_id: selectedProject || null,
            user_email: user.email,
            start_time: now.toISOString(),
            description: description,
            is_manual: false
        });
    };

    const handleStop = () => {
        if (!activeEntry) return;
        
        const now = new Date();
        const durationMinutes = Math.round((now - new Date(activeEntry.start_time)) / 60000);
        
        updateMutation.mutate({
            id: activeEntry.id,
            data: {
                end_time: now.toISOString(),
                duration_minutes: durationMinutes
            }
        });
        
        setIsRunning(false);
        setElapsedSeconds(0);
        setStartTime(null);
        setDescription('');
    };

    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Clock className="w-5 h-5" />
                    Zeiterfassung
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {!isRunning ? (
                    <>
                        <div>
                            <Label>Projekt (optional)</Label>
                            <Select value={selectedProject} onValueChange={(v) => {
                                setSelectedProject(v);
                                setSelectedTask('');
                            }}>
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
                            <Select value={selectedTask} onValueChange={setSelectedTask}>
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
                            <Label>Beschreibung (optional)</Label>
                            <Textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Was wird gemacht?"
                                rows={2}
                            />
                        </div>

                        <Button
                            onClick={handleStart}
                            disabled={!selectedTask}
                            className="w-full bg-green-600 hover:bg-green-700"
                            size="lg"
                        >
                            <Play className="w-5 h-5 mr-2" />
                            Zeiterfassung starten
                        </Button>
                    </>
                ) : (
                    <div className="space-y-4">
                        <div className="text-center">
                            <div className="text-4xl font-mono font-bold text-gray-900">
                                {formatTime(elapsedSeconds)}
                            </div>
                            {startTime && (
                                <div className="text-sm text-gray-500 mt-2">
                                    Gestartet: {startTime.toLocaleTimeString('de-DE')}
                                </div>
                            )}
                        </div>

                        <Button
                            onClick={handleStop}
                            className="w-full bg-red-600 hover:bg-red-700"
                            size="lg"
                        >
                            <Pause className="w-5 h-5 mr-2" />
                            Zeiterfassung stoppen
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}