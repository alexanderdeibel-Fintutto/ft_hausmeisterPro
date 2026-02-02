import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { 
    Sparkles, Loader2, Clock, Calendar, CheckCircle2, 
    Edit, X, Plus, Brain, TrendingUp 
} from 'lucide-react';
import { toast } from 'sonner';

export default function AITimeSuggestions() {
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [includeCalendar, setIncludeCalendar] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    const [suggestions, setSuggestions] = useState(null);
    const [editingSuggestion, setEditingSuggestion] = useState(null);
    const [selectedSuggestions, setSelectedSuggestions] = useState(new Set());

    const queryClient = useQueryClient();

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks'],
        queryFn: () => base44.entities.Task.list('-created_date', 100)
    });

    const createEntriesMutation = useMutation({
        mutationFn: async (entries) => {
            const results = await Promise.all(
                entries.map(entry => base44.entities.TimeEntry.create(entry))
            );
            return results;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries(['timeEntries']);
            toast.success(`${data.length} Zeiteinträge erstellt`);
            setSuggestions(null);
            setSelectedSuggestions(new Set());
        }
    });

    const handleGenerate = async () => {
        setIsGenerating(true);
        setSuggestions(null);
        setSelectedSuggestions(new Set());

        try {
            const response = await base44.functions.invoke('suggestTimeEntries', {
                date: selectedDate,
                includeCalendar: includeCalendar
            });

            if (response.data.success) {
                setSuggestions(response.data);
                // Automatisch alle hochqualitativen Vorschläge auswählen
                const highConfidence = new Set(
                    response.data.suggestions
                        .filter(s => s.confidence_score >= 7)
                        .map((_, idx) => idx)
                );
                setSelectedSuggestions(highConfidence);
                toast.success('Vorschläge generiert');
            } else {
                toast.error('Fehler bei der Generierung');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Fehler beim Generieren der Vorschläge');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleToggleSuggestion = (index) => {
        const newSelected = new Set(selectedSuggestions);
        if (newSelected.has(index)) {
            newSelected.delete(index);
        } else {
            newSelected.add(index);
        }
        setSelectedSuggestions(newSelected);
    };

    const handleEditSuggestion = (index, suggestion) => {
        setEditingSuggestion({ index, ...suggestion });
    };

    const handleSaveEdit = () => {
        const newSuggestions = [...suggestions.suggestions];
        newSuggestions[editingSuggestion.index] = {
            ...editingSuggestion,
            index: undefined
        };
        setSuggestions({ ...suggestions, suggestions: newSuggestions });
        setEditingSuggestion(null);
        toast.success('Vorschlag aktualisiert');
    };

    const handleConfirmSelected = async () => {
        const selectedEntries = Array.from(selectedSuggestions).map(idx => {
            const suggestion = suggestions.suggestions[idx];
            const startDate = new Date(selectedDate);
            const [hours, minutes] = suggestion.start_time.split(':').map(Number);
            startDate.setHours(hours, minutes, 0, 0);

            return {
                user_email: null, // will be set by backend
                project_id: suggestion.project_id || null,
                task_id: suggestion.task_id || null,
                start_time: startDate.toISOString(),
                duration_minutes: suggestion.duration_minutes,
                description: suggestion.description
            };
        });

        createEntriesMutation.mutate(selectedEntries);
    };

    const getConfidenceColor = (score) => {
        return score >= 8 ? 'bg-green-100 text-green-800' :
               score >= 6 ? 'bg-blue-100 text-blue-800' :
               score >= 4 ? 'bg-yellow-100 text-yellow-800' :
               'bg-gray-100 text-gray-800';
    };

    const getSourceIcon = (source) => {
        return source === 'calendar' ? <Calendar className="w-4 h-4" /> :
               source === 'task' ? <CheckCircle2 className="w-4 h-4" /> :
               source === 'pattern' ? <TrendingUp className="w-4 h-4" /> :
               <Brain className="w-4 h-4" />;
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-purple-600" />
                        KI-gestützte Zeiterfassungsvorschläge
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <Label>Datum</Label>
                            <Input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                            />
                        </div>
                        <div className="flex items-end">
                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={includeCalendar}
                                    onCheckedChange={setIncludeCalendar}
                                />
                                <Label>Kalender einbeziehen</Label>
                            </div>
                        </div>
                    </div>

                    <Button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="w-full bg-purple-600 hover:bg-purple-700"
                    >
                        {isGenerating ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Generiere Vorschläge...
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4 mr-2" />
                                Vorschläge generieren
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>

            {suggestions && (
                <div className="space-y-4">
                    <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="pt-6">
                            <p className="text-sm text-blue-900 mb-2">{suggestions.summary}</p>
                            <div className="flex gap-4 text-sm">
                                <Badge className="bg-blue-100 text-blue-800">
                                    {suggestions.suggestions.length} Vorschläge
                                </Badge>
                                <Badge className="bg-purple-100 text-purple-800">
                                    {suggestions.total_suggested_hours?.toFixed(1)}h gesamt
                                </Badge>
                                <Badge className="bg-green-100 text-green-800">
                                    {selectedSuggestions.size} ausgewählt
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-3">
                        {suggestions.suggestions.map((suggestion, idx) => {
                            const isSelected = selectedSuggestions.has(idx);
                            const project = projects.find(p => p.id === suggestion.project_id);
                            const task = tasks.find(t => t.id === suggestion.task_id);

                            return (
                                <Card 
                                    key={idx}
                                    className={`cursor-pointer transition-all ${
                                        isSelected ? 'border-purple-300 bg-purple-50' : 'hover:border-gray-300'
                                    }`}
                                    onClick={() => handleToggleSuggestion(idx)}
                                >
                                    <CardContent className="pt-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                                                        isSelected ? 'bg-purple-600 border-purple-600' : 'border-gray-300'
                                                    }`}>
                                                        {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                                                    </div>
                                                    <span className="font-semibold">
                                                        {suggestion.start_time} - {suggestion.duration_minutes} Min
                                                    </span>
                                                    {getSourceIcon(suggestion.source)}
                                                    <Badge className={getConfidenceColor(suggestion.confidence_score)}>
                                                        {suggestion.confidence_score}/10
                                                    </Badge>
                                                </div>

                                                {project && (
                                                    <div className="mb-1">
                                                        <Badge variant="outline" className="mr-2">
                                                            {project.name}
                                                        </Badge>
                                                        {task && (
                                                            <Badge variant="outline">{task.title}</Badge>
                                                        )}
                                                    </div>
                                                )}

                                                <p className="text-sm text-gray-700 mb-2">
                                                    {suggestion.description}
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    <strong>Grund:</strong> {suggestion.reasoning}
                                                </p>
                                            </div>

                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleEditSuggestion(idx, suggestion);
                                                }}
                                            >
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>

                    {selectedSuggestions.size > 0 && (
                        <Card className="border-purple-300 bg-purple-50">
                            <CardContent className="pt-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-purple-900">
                                            {selectedSuggestions.size} Einträge ausgewählt
                                        </p>
                                        <p className="text-sm text-purple-700">
                                            {Array.from(selectedSuggestions)
                                                .reduce((sum, idx) => sum + suggestions.suggestions[idx].duration_minutes, 0) / 60
                                                .toFixed(1)}h Gesamtzeit
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            onClick={() => setSelectedSuggestions(new Set())}
                                        >
                                            Abwählen
                                        </Button>
                                        <Button
                                            onClick={handleConfirmSelected}
                                            disabled={createEntriesMutation.isPending}
                                            className="bg-purple-600 hover:bg-purple-700"
                                        >
                                            {createEntriesMutation.isPending ? (
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            ) : (
                                                <Plus className="w-4 h-4 mr-2" />
                                            )}
                                            Zeiteinträge erstellen
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            )}

            {/* Edit Dialog */}
            {editingSuggestion && (
                <Card className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[600px] z-50 shadow-2xl">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base">Vorschlag bearbeiten</CardTitle>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setEditingSuggestion(null)}
                            >
                                <X className="w-4 h-4" />
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Startzeit</Label>
                                <Input
                                    type="time"
                                    value={editingSuggestion.start_time}
                                    onChange={(e) => setEditingSuggestion({
                                        ...editingSuggestion,
                                        start_time: e.target.value
                                    })}
                                />
                            </div>
                            <div>
                                <Label>Dauer (Minuten)</Label>
                                <Input
                                    type="number"
                                    value={editingSuggestion.duration_minutes}
                                    onChange={(e) => setEditingSuggestion({
                                        ...editingSuggestion,
                                        duration_minutes: parseInt(e.target.value)
                                    })}
                                />
                            </div>
                        </div>

                        <div>
                            <Label>Beschreibung</Label>
                            <Textarea
                                value={editingSuggestion.description}
                                onChange={(e) => setEditingSuggestion({
                                    ...editingSuggestion,
                                    description: e.target.value
                                })}
                                rows={3}
                            />
                        </div>

                        <div className="flex gap-2 pt-4">
                            <Button onClick={handleSaveEdit} className="flex-1">
                                Speichern
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setEditingSuggestion(null)}
                            >
                                Abbrechen
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {editingSuggestion && (
                <div 
                    className="fixed inset-0 bg-black/50 z-40"
                    onClick={() => setEditingSuggestion(null)}
                />
            )}
        </div>
    );
}