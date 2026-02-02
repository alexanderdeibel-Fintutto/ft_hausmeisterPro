import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Wand2, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function AITaskGenerator() {
    const [selectedProject, setSelectedProject] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [result, setResult] = useState(null);

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const handleGenerate = async () => {
        if (!selectedProject) {
            toast.error('Bitte wählen Sie ein Projekt aus');
            return;
        }

        setIsGenerating(true);
        setResult(null);

        try {
            const response = await base44.functions.invoke('generateTasksFromProject', {
                projectId: selectedProject
            });

            if (response.data.success) {
                setResult(response.data);
                toast.success(response.data.message);
            } else {
                toast.error('Fehler beim Generieren der Tasks');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Fehler beim Generieren der Tasks');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Wand2 className="w-5 h-5 text-purple-600" />
                    KI-gestützte Task-Generierung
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
                                    {p.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Button 
                    onClick={handleGenerate} 
                    disabled={isGenerating || !selectedProject}
                    className="w-full bg-purple-600 hover:bg-purple-700"
                >
                    {isGenerating ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Generiere Tasks mit KI...
                        </>
                    ) : (
                        <>
                            <Wand2 className="w-4 h-4 mr-2" />
                            Tasks automatisch generieren
                        </>
                    )}
                </Button>

                {result && (
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                            <div className="flex-1">
                                <h4 className="font-semibold text-green-900 mb-2">{result.message}</h4>
                                <div className="space-y-2">
                                    {result.tasks?.slice(0, 5).map((task, idx) => (
                                        <div key={idx} className="text-sm">
                                            <p className="font-medium text-green-800">• {task.title}</p>
                                            <p className="text-green-700 text-xs ml-3">
                                                {task.priority} | {task.estimated_hours}h
                                            </p>
                                        </div>
                                    ))}
                                    {result.tasks?.length > 5 && (
                                        <p className="text-xs text-green-700">
                                            ...und {result.tasks.length - 5} weitere Tasks
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}