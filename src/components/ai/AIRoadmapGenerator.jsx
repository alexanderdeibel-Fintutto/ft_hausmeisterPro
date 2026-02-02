import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Loader2, Map, Target, Calendar, Users, AlertTriangle, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';

export default function AIRoadmapGenerator() {
    const [selectedProject, setSelectedProject] = useState('');
    const [goals, setGoals] = useState('');
    const [duration, setDuration] = useState('');
    const [constraints, setConstraints] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [roadmap, setRoadmap] = useState(null);

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const handleGenerate = async () => {
        if (!selectedProject) {
            toast.error('Bitte wählen Sie ein Projekt');
            return;
        }

        setIsGenerating(true);
        setRoadmap(null);

        try {
            const response = await base44.functions.invoke('generateProjectRoadmap', {
                projectId: selectedProject,
                goals: goals,
                duration: duration,
                constraints: constraints
            });

            if (response.data.success) {
                setRoadmap(response.data);
                toast.success('Roadmap erfolgreich generiert');
            } else {
                toast.error('Fehler bei der Generierung');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Fehler bei der Roadmap-Generierung');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Map className="w-5 h-5 text-blue-600" />
                        Projekt-Roadmap generieren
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
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label>Projektziele (optional)</Label>
                        <Textarea
                            placeholder="Beschreiben Sie die Hauptziele des Projekts..."
                            value={goals}
                            onChange={(e) => setGoals(e.target.value)}
                            rows={3}
                        />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <Label>Gewünschte Dauer (optional)</Label>
                            <Input
                                placeholder="z.B. 3 Monate, 12 Wochen"
                                value={duration}
                                onChange={(e) => setDuration(e.target.value)}
                            />
                        </div>
                        <div>
                            <Label>Einschränkungen (optional)</Label>
                            <Input
                                placeholder="z.B. Begrenztes Budget, feste Deadlines"
                                value={constraints}
                                onChange={(e) => setConstraints(e.target.value)}
                            />
                        </div>
                    </div>

                    <Button
                        onClick={handleGenerate}
                        disabled={isGenerating || !selectedProject}
                        className="w-full"
                    >
                        {isGenerating ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Generiere Roadmap...
                            </>
                        ) : (
                            <>
                                <Map className="w-4 h-4 mr-2" />
                                Roadmap generieren
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>

            {roadmap && (
                <div className="space-y-6">
                    <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="pt-6">
                            <p className="text-sm text-blue-900">{roadmap.roadmap.summary}</p>
                        </CardContent>
                    </Card>

                    {/* Phasen */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-purple-600" />
                                Projekt-Phasen ({roadmap.roadmap.phases?.length || 0})
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {roadmap.roadmap.phases?.map((phase, idx) => (
                                    <div key={idx} className="p-4 border rounded-lg bg-gradient-to-r from-purple-50 to-blue-50">
                                        <div className="flex items-start justify-between mb-3">
                                            <h4 className="font-semibold text-lg">{phase.name}</h4>
                                            <Badge className="bg-purple-100 text-purple-800">
                                                {phase.duration_days} Tage
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-gray-700 mb-3">{phase.description}</p>
                                        
                                        <div className="grid md:grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="font-semibold mb-1">Ziele:</p>
                                                <ul className="list-disc list-inside space-y-1 text-gray-700">
                                                    {phase.goals?.map((goal, i) => (
                                                        <li key={i}>{goal}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div>
                                                <p className="font-semibold mb-1">Deliverables:</p>
                                                <ul className="list-disc list-inside space-y-1 text-gray-700">
                                                    {phase.deliverables?.map((del, i) => (
                                                        <li key={i}>{del}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>

                                        {phase.required_skills?.length > 0 && (
                                            <div className="mt-3">
                                                <p className="text-xs font-semibold mb-1">Erforderliche Skills:</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {phase.required_skills.map((skill, i) => (
                                                        <Badge key={i} variant="outline" className="text-xs">
                                                            {skill}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {phase.estimated_budget > 0 && (
                                            <div className="mt-2 text-sm">
                                                <strong>Budget:</strong> {phase.estimated_budget.toLocaleString()} EUR
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Milestones */}
                    {roadmap.roadmap.milestones?.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Target className="w-5 h-5 text-green-600" />
                                    Meilensteine ({roadmap.roadmap.milestones.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {roadmap.roadmap.milestones.map((milestone, idx) => (
                                        <div key={idx} className="p-3 border rounded-lg bg-green-50">
                                            <div className="flex items-start justify-between mb-2">
                                                <h4 className="font-semibold">{milestone.name}</h4>
                                                <Badge className="bg-green-100 text-green-800">
                                                    Tag {milestone.offset_days}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-gray-700 mb-2">{milestone.description}</p>
                                            <Badge variant="outline" className="text-xs mb-2">
                                                Phase: {milestone.phase}
                                            </Badge>
                                            {milestone.acceptance_criteria?.length > 0 && (
                                                <div className="mt-2">
                                                    <p className="text-xs font-semibold mb-1">Akzeptanzkriterien:</p>
                                                    <ul className="list-disc list-inside text-xs text-gray-600 space-y-0.5">
                                                        {milestone.acceptance_criteria.map((criteria, i) => (
                                                            <li key={i}>{criteria}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Task Clusters */}
                    {roadmap.roadmap.task_clusters?.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Aufgaben-Cluster</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {roadmap.roadmap.task_clusters.map((cluster, idx) => (
                                        <div key={idx} className="p-3 border rounded-lg">
                                            <div className="flex items-start justify-between mb-2">
                                                <h4 className="font-semibold">{cluster.name}</h4>
                                                <div className="flex gap-2">
                                                    <Badge className={
                                                        cluster.priority === 'high' ? 'bg-red-100 text-red-800' :
                                                        cluster.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-blue-100 text-blue-800'
                                                    }>
                                                        {cluster.priority}
                                                    </Badge>
                                                    <Badge variant="outline">
                                                        ~{cluster.estimated_task_count} Tasks
                                                    </Badge>
                                                </div>
                                            </div>
                                            <p className="text-sm text-gray-700 mb-2">{cluster.description}</p>
                                            {cluster.dependencies?.length > 0 && (
                                                <p className="text-xs text-gray-500">
                                                    <strong>Abhängigkeiten:</strong> {cluster.dependencies.join(', ')}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Ressourcenplanung */}
                    {roadmap.roadmap.resource_planning && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Users className="w-5 h-5 text-blue-600" />
                                    Ressourcenplanung
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {roadmap.roadmap.resource_planning.team_allocation?.length > 0 && (
                                    <div>
                                        <p className="text-sm font-semibold mb-1">Team-Aufteilung:</p>
                                        <ul className="list-disc list-inside text-sm text-gray-700">
                                            {roadmap.roadmap.resource_planning.team_allocation.map((item, i) => (
                                                <li key={i}>{item}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {roadmap.roadmap.resource_planning.critical_resources?.length > 0 && (
                                    <div className="p-3 bg-orange-50 border border-orange-200 rounded">
                                        <p className="text-sm font-semibold mb-1 text-orange-900">Kritische Ressourcen:</p>
                                        <ul className="list-disc list-inside text-sm text-orange-800">
                                            {roadmap.roadmap.resource_planning.critical_resources.map((item, i) => (
                                                <li key={i}>{item}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {/* Risiken */}
                    {roadmap.roadmap.risks?.length > 0 && (
                        <Card className="border-orange-200">
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2 text-orange-900">
                                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                                    Identifizierte Risiken
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {roadmap.roadmap.risks.map((risk, idx) => (
                                        <div key={idx} className="p-3 bg-orange-50 border border-orange-200 rounded">
                                            <h4 className="font-semibold text-orange-900 mb-1">{risk.risk}</h4>
                                            <p className="text-sm text-orange-800 mb-2">
                                                <strong>Impact:</strong> {risk.impact}
                                            </p>
                                            <p className="text-sm text-green-700">
                                                <strong>Mitigation:</strong> {risk.mitigation}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Empfehlungen */}
                    {roadmap.roadmap.recommendations?.length > 0 && (
                        <Card className="bg-blue-50 border-blue-200">
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2 text-blue-900">
                                    <Lightbulb className="w-5 h-5 text-blue-600" />
                                    Empfehlungen
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {roadmap.roadmap.recommendations.map((rec, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-blue-900">
                                            <span className="text-blue-600">→</span>
                                            <span>{rec}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
}