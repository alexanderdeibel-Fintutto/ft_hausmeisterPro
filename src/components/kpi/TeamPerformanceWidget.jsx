import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Users, Award, TrendingUp } from 'lucide-react';

export default function TeamPerformanceWidget({ config }) {
    const { data: teamMembers = [] } = useQuery({
        queryKey: ['teamMembers', config?.team_id],
        queryFn: () => config?.team_id 
            ? base44.entities.TeamMember.filter({ team_id: config.team_id })
            : base44.entities.TeamMember.list(),
        enabled: !!config?.team_id
    });

    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks', config?.team_id],
        queryFn: async () => {
            const filter = config?.team_id ? { team_id: config.team_id } : {};
            return await base44.entities.Task.filter(filter, '-created_date', 1000);
        }
    });

    const { data: timeEntries = [] } = useQuery({
        queryKey: ['timeEntries', config?.team_id],
        queryFn: async () => {
            const filter = {};
            if (config?.team_id) filter.team_id = config.team_id;
            return await base44.entities.TimeEntry.filter(filter, '-start_time', 2000);
        }
    });

    const memberStats = teamMembers.map(member => {
        const memberTasks = tasks.filter(t => t.created_by === member.user_email);
        const completedTasks = memberTasks.filter(t => t.status === 'done').length;
        const memberTime = timeEntries.filter(e => e.user_email === member.user_email);
        const totalMinutes = memberTime.reduce((sum, e) => sum + (e.duration_minutes || 0), 0);
        const totalHours = (totalMinutes / 60).toFixed(1);

        return {
            email: member.user_email,
            completedTasks,
            totalHours: parseFloat(totalHours),
            totalTasks: memberTasks.length
        };
    }).sort((a, b) => b.completedTasks - a.completedTasks);

    const topPerformers = memberStats.slice(0, 3);
    const totalCompletedTasks = memberStats.reduce((sum, m) => sum + m.completedTasks, 0);
    const totalTrackedHours = memberStats.reduce((sum, m) => sum + m.totalHours, 0).toFixed(1);

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Users className="w-5 h-5 text-orange-600" />
                    Team-Performance
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-orange-50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-orange-900">{teamMembers.length}</div>
                        <div className="text-xs text-orange-600">Teammitglieder</div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                        <div className="text-2xl font-bold text-green-900">{totalCompletedTasks}</div>
                        <div className="text-xs text-green-600">Abgeschlossene Tasks</div>
                    </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <span className="text-sm text-blue-700 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Gesamt erfasste Zeit
                    </span>
                    <span className="text-lg font-bold text-blue-900">{totalTrackedHours}h</span>
                </div>

                {topPerformers.length > 0 && (
                    <div className="pt-3 border-t">
                        <div className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <Award className="w-4 h-4 text-yellow-500" />
                            Top Performer
                        </div>
                        <div className="space-y-3">
                            {topPerformers.map((member, idx) => (
                                <div key={member.email} className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                        idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                                        idx === 1 ? 'bg-gray-100 text-gray-700' :
                                        'bg-orange-100 text-orange-700'
                                    }`}>
                                        {idx + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-medium text-gray-900 truncate">
                                            {member.email.split('@')[0]}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {member.completedTasks} Tasks · {member.totalHours}h
                                        </div>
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