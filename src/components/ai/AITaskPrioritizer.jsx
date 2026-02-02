import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ArrowUpDown, Loader2, TrendingUp, ArrowUp, ArrowDown } from 'lucide-react';
import { toast } from 'sonner';

export default function AITaskPrioritizer() {
    const [selectedProject, setSelectedProject] = useState('');
    const [isPrioritizing, setIsPrioritizing] = useState(false);
    const [result, setResult] = useState(null);

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const handlePrioritize = async () => {
        if (!selectedProject) {
            toast.error('Bitte wählen Sie ein Projekt aus');
            return;
        }

        setIsPrioritizing(true);
        setResult(null);

        try {
            const response = await base44.functions.invoke('reprioritizeTasks', {
                projectId: selectedProject
            });

            if (response.data.success) {
                setResult(response.data);
                toast.success(response.data.message);
            } else {
                toast.error('Fehler bei der Priorisierung');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Fehler bei der Priorisierung');
        } finally {
            setIsPrioritizing(false);
        }
    };

    const priorityColors = {
        low: 'bg-gray-100 text-gray-800',
        medium: 'bg-blue-100 text-blue-800',
        high: 'bg-orange-100 text-orange-800',
        urgent: 'bg-red-100 text-red-800',
        critical: 'bg-red-600 text-white'
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ArrowUpDown className="w-5 h-5 text-blue-600" />
                    KI-gestützte Priorisierung
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <Label>Projekt auswählen</Label>
                    <Select value={selectedProject} onValueChange={setSelectedProject}>
                        <SelectTrigger>
                            <SelectValue placeholder="Projekt wählen..." />
                        </SelectTrigger>
                        <SelectContent>
                            {projects.map(p => (
                                <SelectItem key={p.id} value={p.id}>
                                    {p.name} ({p.progress}% Fortschritt)
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Button 
                    onClick={handlePrioritize} 
                    disabled={isPrioritizing || !selectedProject}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                >
                    {isPrioritizing ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Analysiere und priorisiere...
                        </>
                    ) : (
                        <>
                            <TrendingUp className="w-4 h-4 mr-2" />
                            Tasks neu priorisieren
                        </>
                    )}
                </Button>

                {result && (
                    <div className="space-y-4">
                        {result.recommendation && (
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <h4 className="font-semibold text-blue-900 mb-2">Empfehlung</h4>
                                <p className="text-sm text-blue-800">{result.recommendation}</p>
                            </div>
                        )}

                        {result.updates?.length > 0 && (
                            <div className="space-y-2">
                                <h4 className="font-semibold text-gray-900">
                                    Änderungen ({result.updates.length})
                                </h4>
                                <div className="space-y-2 max-h-96 overflow-y-auto">
                                    {result.updates.map((update, idx) => (
                                        <div key={idx} className="p-3 border rounded-lg">
                                            <div className="flex items-start justify-between gap-2 mb-2">
                                                <p className="font-medium text-sm">{update.task}</p>
                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    <Badge className={priorityColors[update.old_priority]}>
                                                        {update.old_priority}
                                                    </Badge>
                                                    <ArrowUp className="w-4 h-4 text-gray-400" />
                                                    <Badge className={priorityColors[update.new_priority]}>
                                                        {update.new_priority}
                                                    </Badge>
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-600">{update.reason}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}