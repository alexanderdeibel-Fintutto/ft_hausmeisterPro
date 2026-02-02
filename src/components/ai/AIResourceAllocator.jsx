import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Loader2, Users, Target, TrendingUp, AlertCircle, Award } from 'lucide-react';
import { toast } from 'sonner';

export default function AIResourceAllocator() {
    const [selectedProject, setSelectedProject] = useState('');
    const [considerWorkload, setConsiderWorkload] = useState(true);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [allocation, setAllocation] = useState(null);

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const handleAnalyze = async () => {
        if (!selectedProject) {
            toast.error('Bitte wählen Sie ein Projekt');
            return;
        }

        setIsAnalyzing(true);
        setAllocation(null);

        try {
            const response = await base44.functions.invoke('suggestResourceAllocation', {
                projectId: selectedProject,
                considerWorkload: considerWorkload
            });

            if (response.data.success) {
                setAllocation(response.data);
                toast.success('Ressourcen-Analyse abgeschlossen');
            } else {
                toast.error('Fehler bei der Analyse');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Fehler bei der Ressourcenanalyse');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const getWorkloadColor = (status) => {
        return status === 'high' ? 'bg-red-100 text-red-800' :
               status === 'medium' ? 'bg-yellow-100 text-yellow-800' :
               'bg-green-100 text-green-800';
    };

    const getRiskColor = (risk) => {
        return risk === 'high' ? 'bg-red-100 text-red-800' :
               risk === 'medium' ? 'bg-yellow-100 text-yellow-800' :
               'bg-green-100 text-green-800';
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-600" />
                        Intelligente Ressourcenzuweisung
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

                    <div className="flex items-center gap-2">
                        <Switch
                            checked={considerWorkload}
                            onCheckedChange={setConsiderWorkload}
                        />
                        <Label>Aktuelle Auslastung berücksichtigen</Label>
                    </div>

                    <Button
                        onClick={handleAnalyze}
                        disabled={isAnalyzing || !selectedProject}
                        className="w-full"
                    >
                        {isAnalyzing ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Analysiere...
                            </>
                        ) : (
                            <>
                                <Target className="w-4 h-4 mr-2" />
                                Ressourcen analysieren
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>

            {allocation && (
                <div className="space-y-6">
                    {/* Workload Balance Status */}
                    {allocation.ai_recommendations.workload_balance && (
                        <Card className={
                            allocation.ai_recommendations.workload_balance.status === 'critical' ? 'border-red-300 bg-red-50' :
                            allocation.ai_recommendations.workload_balance.status === 'unbalanced' ? 'border-yellow-300 bg-yellow-50' :
                            'border-green-300 bg-green-50'
                        }>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-semibold mb-1">Team Workload Balance</h3>
                                        <Badge className={
                                            allocation.ai_recommendations.workload_balance.status === 'critical' ? 'bg-red-200 text-red-900' :
                                            allocation.ai_recommendations.workload_balance.status === 'unbalanced' ? 'bg-yellow-200 text-yellow-900' :
                                            'bg-green-200 text-green-900'
                                        }>
                                            {allocation.ai_recommendations.workload_balance.status === 'balanced' ? 'Ausgewogen' :
                                             allocation.ai_recommendations.workload_balance.status === 'unbalanced' ? 'Unausgewogen' : 'Kritisch'}
                                        </Badge>
                                    </div>
                                    <TrendingUp className="w-8 h-8 text-gray-400" />
                                </div>
                                
                                {allocation.ai_recommendations.workload_balance.overloaded_members?.length > 0 && (
                                    <div className="mt-3 p-2 bg-red-100 border border-red-200 rounded">
                                        <p className="text-sm font-semibold text-red-900">Überlastet:</p>
                                        <p className="text-sm text-red-800">
                                            {allocation.ai_recommendations.workload_balance.overloaded_members.join(', ')}
                                        </p>
                                    </div>
                                )}

                                {allocation.ai_recommendations.workload_balance.underutilized_members?.length > 0 && (
                                    <div className="mt-2 p-2 bg-blue-100 border border-blue-200 rounded">
                                        <p className="text-sm font-semibold text-blue-900">Unterausgelastet:</p>
                                        <p className="text-sm text-blue-800">
                                            {allocation.ai_recommendations.workload_balance.underutilized_members.join(', ')}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {/* Task Assignments */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Empfohlene Zuweisungen</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {allocation.ai_recommendations.assignments?.map((assignment, idx) => (
                                    <div key={idx} className="border rounded-lg p-4 bg-gray-50">
                                        <h4 className="font-semibold mb-3">{assignment.task_title}</h4>
                                        
                                        <div className="space-y-3">
                                            {assignment.recommendations?.slice(0, 3).map((rec, recIdx) => (
                                                <div 
                                                    key={recIdx}
                                                    className={`p-3 rounded border ${recIdx === 0 ? 'bg-blue-50 border-blue-200' : 'bg-white'}`}
                                                >
                                                    <div className="flex items-start justify-between mb-2">
                                                        <div className="flex items-center gap-2">
                                                            {recIdx === 0 && <Award className="w-4 h-4 text-blue-600" />}
                                                            <span className="font-medium">{rec.user_email}</span>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <Badge className="bg-purple-100 text-purple-800">
                                                                Match: {rec.match_score}/10
                                                            </Badge>
                                                            <Badge className={getRiskColor(rec.risk_level)}>
                                                                {rec.risk_level} risk
                                                            </Badge>
                                                        </div>
                                                    </div>

                                                    <p className="text-sm text-gray-700 mb-2">{rec.reasoning}</p>

                                                    <div className="flex flex-wrap gap-2 mt-2">
                                                        {rec.skill_match?.length > 0 && (
                                                            <div className="flex gap-1">
                                                                {rec.skill_match.map((skill, i) => (
                                                                    <Badge key={i} variant="outline" className="text-xs">
                                                                        {skill}
                                                                    </Badge>
                                                                ))}
                                                            </div>
                                                        )}
                                                        <Badge className={
                                                            rec.workload_impact === 'high' ? 'bg-red-100 text-red-800' :
                                                            rec.workload_impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-green-100 text-green-800'
                                                        }>
                                                            {rec.workload_impact} impact
                                                        </Badge>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Team Analysis */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Team-Analyse</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {allocation.team_analysis?.map((member, idx) => (
                                    <div key={idx} className="p-3 border rounded-lg">
                                        <div className="flex items-start justify-between mb-2">
                                            <div>
                                                <h4 className="font-semibold">{member.email}</h4>
                                                <Badge variant="outline" className="mt-1">{member.role}</Badge>
                                            </div>
                                            <Badge className={getWorkloadColor(member.current_workload.workload_status)}>
                                                {member.current_workload.workload_status} workload
                                            </Badge>
                                        </div>

                                        <div className="grid md:grid-cols-3 gap-4 text-sm mt-3">
                                            <div>
                                                <p className="text-gray-500">Aktive Tasks</p>
                                                <p className="font-semibold">{member.current_workload.active_tasks}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Std/Woche</p>
                                                <p className="font-semibold">{member.current_workload.avg_hours_per_week}h</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Pünktlichkeit</p>
                                                <p className="font-semibold">{member.performance.on_time_rate}%</p>
                                            </div>
                                        </div>

                                        {member.skills?.length > 0 && (
                                            <div className="mt-2">
                                                <p className="text-xs font-semibold mb-1">Skills:</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {member.skills.map((skill, i) => (
                                                        <Badge key={i} variant="outline" className="text-xs">
                                                            {skill.skill_name} (Lvl {skill.proficiency_level})
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Optimization Recommendations */}
                    {allocation.ai_recommendations.optimization_recommendations?.length > 0 && (
                        <Card className="bg-green-50 border-green-200">
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2 text-green-900">
                                    <AlertCircle className="w-5 h-5 text-green-600" />
                                    Optimierungsempfehlungen
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {allocation.ai_recommendations.optimization_recommendations.map((rec, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-green-900">
                                            <span className="text-green-600">✓</span>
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