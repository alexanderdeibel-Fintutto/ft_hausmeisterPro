import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function ProjectTimeOverview({ projectId }) {
    const { data: timeEntries = [] } = useQuery({
        queryKey: ['timeEntries', projectId],
        queryFn: () => base44.entities.TimeEntry.filter({ project_id: projectId }, '-start_time', 1000),
        enabled: !!projectId
    });

    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks', projectId],
        queryFn: () => base44.entities.Task.filter({ project_id: projectId }),
        enabled: !!projectId
    });

    const totalTrackedMinutes = timeEntries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0);
    const totalTrackedHours = (totalTrackedMinutes / 60).toFixed(1);

    const totalEstimatedHours = tasks.reduce((sum, t) => sum + (t.estimated_hours || 0), 0);
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const totalTasks = tasks.length;

    const progressPercent = totalEstimatedHours > 0 
        ? Math.min(100, Math.round((totalTrackedMinutes / 60 / totalEstimatedHours) * 100))
        : 0;

    const isOverBudget = totalTrackedMinutes / 60 > totalEstimatedHours && totalEstimatedHours > 0;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Projekt-Zeitübersicht
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-blue-50 p-3 rounded-lg">
                        <div className="text-xs text-blue-600 mb-1">Erfasste Zeit</div>
                        <div className="text-xl font-bold text-blue-900">{totalTrackedHours}h</div>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                        <div className="text-xs text-purple-600 mb-1">Geschätzt</div>
                        <div className="text-xl font-bold text-purple-900">{totalEstimatedHours}h</div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                        <div className="text-xs text-green-600 mb-1">Tasks</div>
                        <div className="text-xl font-bold text-green-900">{completedTasks}/{totalTasks}</div>
                    </div>
                </div>

                {totalEstimatedHours > 0 && (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Zeitbudget</span>
                            <span className={`font-medium ${isOverBudget ? 'text-red-600' : 'text-gray-900'}`}>
                                {progressPercent}%
                            </span>
                        </div>
                        <Progress value={progressPercent} className={isOverBudget ? 'bg-red-100' : ''} />
                        {isOverBudget && (
                            <div className="flex items-center gap-2 text-sm text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                Zeitbudget überschritten
                            </div>
                        )}
                    </div>
                )}

                <div className="pt-4 border-t">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Verbleibend</span>
                        <span className="font-medium text-gray-900">
                            {Math.max(0, totalEstimatedHours - (totalTrackedMinutes / 60)).toFixed(1)}h
                        </span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}