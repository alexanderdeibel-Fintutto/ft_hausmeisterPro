import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
    Users, CheckCircle2, Clock, AlertTriangle, 
    TrendingUp, Briefcase, Target 
} from 'lucide-react';

export default function PerformanceMetrics({ metrics }) {
    const metricsData = [
        {
            icon: Users,
            label: 'Aktive Mitglieder',
            value: metrics.total_users,
            color: 'text-blue-600',
            bg: 'bg-blue-50'
        },
        {
            icon: CheckCircle2,
            label: 'Tasks erledigt',
            value: metrics.completed_tasks,
            subValue: `von ${metrics.total_tasks}`,
            color: 'text-green-600',
            bg: 'bg-green-50'
        },
        {
            icon: Target,
            label: 'Abschlussrate',
            value: `${metrics.avg_completion_rate}%`,
            color: 'text-purple-600',
            bg: 'bg-purple-50',
            progress: parseFloat(metrics.avg_completion_rate)
        },
        {
            icon: Clock,
            label: 'Arbeitsstunden',
            value: `${metrics.total_hours}h`,
            color: 'text-orange-600',
            bg: 'bg-orange-50'
        },
        {
            icon: TrendingUp,
            label: 'In Arbeit',
            value: metrics.in_progress_tasks,
            color: 'text-blue-600',
            bg: 'bg-blue-50'
        },
        {
            icon: AlertTriangle,
            label: 'Überfällig',
            value: metrics.overdue_tasks,
            color: 'text-red-600',
            bg: 'bg-red-50'
        },
        {
            icon: Briefcase,
            label: 'Aktive Projekte',
            value: metrics.active_projects,
            subValue: `von ${metrics.total_projects}`,
            color: 'text-indigo-600',
            bg: 'bg-indigo-50'
        }
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {metricsData.map((metric, idx) => {
                const Icon = metric.icon;
                return (
                    <Card key={idx}>
                        <CardContent className="pt-6 pb-4">
                            <div className={`w-10 h-10 rounded-lg ${metric.bg} flex items-center justify-center mb-3`}>
                                <Icon className={`w-5 h-5 ${metric.color}`} />
                            </div>
                            <p className="text-xs text-gray-500 mb-1">{metric.label}</p>
                            <p className="text-2xl font-bold">{metric.value}</p>
                            {metric.subValue && (
                                <p className="text-xs text-gray-400 mt-1">{metric.subValue}</p>
                            )}
                            {metric.progress !== undefined && (
                                <Progress value={metric.progress} className="h-1.5 mt-2" />
                            )}
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}