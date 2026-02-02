import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { UserCheck, Loader2, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function AIAssignmentSuggester({ taskId, onAssign }) {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [suggestions, setSuggestions] = useState(null);
    const queryClient = useQueryClient();

    const { data: task } = useQuery({
        queryKey: ['task', taskId],
        queryFn: async () => {
            const tasks = await base44.entities.Task.filter({ id: taskId });
            return tasks[0];
        },
        enabled: !!taskId
    });

    const assignMutation = useMutation({
        mutationFn: ({ taskId, userEmail }) => 
            base44.entities.TaskAssignment.create({
                task_id: taskId,
                user_email: userEmail
            }),
        onSuccess: () => {
            queryClient.invalidateQueries(['taskAssignments']);
            toast.success('Benutzer zugewiesen');
            if (onAssign) onAssign();
        }
    });

    const handleAnalyze = async () => {
        setIsAnalyzing(true);
        setSuggestions(null);

        try {
            const response = await base44.functions.invoke('suggestTaskAssignments', {
                taskId: taskId
            });

            if (response.data.success) {
                setSuggestions(response.data);
                toast.success('Analyse abgeschlossen');
            } else {
                toast.error('Fehler bei der Analyse');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Fehler bei der Analyse');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleAssign = (userEmail) => {
        assignMutation.mutate({ taskId, userEmail });
    };

    if (!task) return null;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-green-600" />
                    KI-Zuweisungsvorschläge
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Task</p>
                    <p className="font-semibold">{task.title}</p>
                    <div className="flex gap-2 mt-2">
                        <Badge variant="outline">{task.priority}</Badge>
                        {task.estimated_hours && (
                            <Badge variant="outline">{task.estimated_hours}h</Badge>
                        )}
                    </div>
                </div>

                <Button 
                    onClick={handleAnalyze} 
                    disabled={isAnalyzing}
                    className="w-full bg-green-600 hover:bg-green-700"
                >
                    {isAnalyzing ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Analysiere Team...
                        </>
                    ) : (
                        <>
                            <TrendingUp className="w-4 h-4 mr-2" />
                            Beste Kandidaten finden
                        </>
                    )}
                </Button>

                {suggestions && (
                    <div className="space-y-4">
                        {suggestions.analysis && (
                            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                <p className="text-sm text-blue-900">{suggestions.analysis}</p>
                            </div>
                        )}

                        <div className="space-y-3">
                            <h4 className="font-semibold text-gray-900">Top Empfehlungen</h4>
                            {suggestions.recommendations?.map((rec, idx) => (
                                <div key={idx} className="p-4 border rounded-lg hover:border-green-300 transition-colors">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Badge className="bg-green-100 text-green-800">
                                                    #{idx + 1}
                                                </Badge>
                                                <p className="font-semibold">{rec.user_name}</p>
                                            </div>
                                            <p className="text-xs text-gray-600 mb-2">{rec.user_email}</p>
                                            <div className="mb-3">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-xs font-medium">Match Score</span>
                                                    <span className="text-xs font-bold text-green-600">
                                                        {rec.matching_score}/100
                                                    </span>
                                                </div>
                                                <Progress value={rec.matching_score} className="h-2" />
                                            </div>
                                        </div>
                                        <Button
                                            size="sm"
                                            onClick={() => handleAssign(rec.user_email)}
                                            disabled={assignMutation.isPending}
                                        >
                                            Zuweisen
                                        </Button>
                                    </div>

                                    <div className="space-y-2">
                                        <p className="text-sm text-gray-700">{rec.reason}</p>
                                        
                                        {rec.pros && rec.pros.length > 0 && (
                                            <div>
                                                <p className="text-xs font-semibold text-green-700 mb-1">Vorteile:</p>
                                                <ul className="space-y-1">
                                                    {rec.pros.map((pro, i) => (
                                                        <li key={i} className="text-xs text-green-600 flex items-start gap-1">
                                                            <CheckCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                                            <span>{pro}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {rec.cons && rec.cons.length > 0 && (
                                            <div>
                                                <p className="text-xs font-semibold text-orange-700 mb-1">Bedenken:</p>
                                                <ul className="space-y-1">
                                                    {rec.cons.map((con, i) => (
                                                        <li key={i} className="text-xs text-orange-600 flex items-start gap-1">
                                                            <XCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                                            <span>{con}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}