import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, Clock, AlertCircle, TrendingUp } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function TaskOverviewWidget({ config }) {
    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks', config?.team_id, config?.project_id],
        queryFn: async () => {
            const filter = {};
            if (config?.team_id) filter.team_id = config.team_id;
            if (config?.project_id) filter.project_id = config.project_id;
            return await base44.entities.Task.filter(filter, '-created_date', 1000);
        }
    });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
    const blockedTasks = tasks.filter(t => t.status === 'blocked').length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const priorityCount = {
        urgent: tasks.filter(t => t.priority === 'urgent' && t.status !== 'done').length,
        critical: tasks.filter(t => t.priority === 'critical' && t.status !== 'done').length,
        high: tasks.filter(t => t.priority === 'high' && t.status !== 'done').length
    };

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <CheckCircle2 className="w-5 h-5 text-blue-600" />
                    Task-Übersicht
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-green-900">{completedTasks}</div>
                        <div className="text-xs text-green-600">Abgeschlossen</div>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-blue-900">{inProgressTasks}</div>
                        <div className="text-xs text-blue-600">In Bearbeitung</div>
                    </div>
                    <div className="bg-yellow-50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-yellow-900">{totalTasks - completedTasks - inProgressTasks}</div>
                        <div className="text-xs text-yellow-600">Offen</div>
                    </div>
                    <div className="bg-red-50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-red-900">{blockedTasks}</div>
                        <div className="text-xs text-red-600">Blockiert</div>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Fertigstellungsrate</span>
                        <span className="font-bold text-gray-900">{completionRate}%</span>
                    </div>
                    <Progress value={completionRate} />
                </div>

                {(priorityCount.urgent > 0 || priorityCount.critical > 0 || priorityCount.high > 0) && (
                    <div className="pt-3 border-t space-y-2">
                        <div className="text-xs font-semibold text-gray-700 mb-2">Hohe Priorität</div>
                        {priorityCount.urgent > 0 && (
                            <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2">
                                    <AlertCircle className="w-3 h-3 text-red-500" />
                                    <span>Dringend</span>
                                </span>
                                <span className="font-medium text-red-600">{priorityCount.urgent}</span>
                            </div>
                        )}
                        {priorityCount.critical > 0 && (
                            <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2">
                                    <AlertCircle className="w-3 h-3 text-orange-500" />
                                    <span>Kritisch</span>
                                </span>
                                <span className="font-medium text-orange-600">{priorityCount.critical}</span>
                            </div>
                        )}
                        {priorityCount.high > 0 && (
                            <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2">
                                    <TrendingUp className="w-3 h-3 text-yellow-500" />
                                    <span>Hoch</span>
                                </span>
                                <span className="font-medium text-yellow-600">{priorityCount.high}</span>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}