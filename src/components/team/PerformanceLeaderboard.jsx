import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award, TrendingUp } from 'lucide-react';

const medals = {
    0: { icon: Trophy, color: 'text-yellow-500', bg: 'bg-yellow-50' },
    1: { icon: Medal, color: 'text-gray-400', bg: 'bg-gray-50' },
    2: { icon: Award, color: 'text-orange-600', bg: 'bg-orange-50' }
};

export default function PerformanceLeaderboard({ leaderboards, title, type }) {
    const data = leaderboards?.[type] || [];
    
    const getMetricValue = (user) => {
        switch(type) {
            case 'by_completion_rate':
                return `${user.completion_rate}%`;
            case 'by_tasks_completed':
                return `${user.completed_tasks} Tasks`;
            case 'by_on_time_rate':
                return `${user.on_time_rate}%`;
            case 'by_high_priority':
                return `${user.high_priority_completed} Tasks`;
            default:
                return '';
        }
    };

    if (!data.length) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">{title}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-gray-500">Keine Daten verfügbar</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    {title}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {data.map((user, index) => {
                        const medal = medals[index];
                        const Icon = medal?.icon;
                        
                        return (
                            <div 
                                key={index} 
                                className={`flex items-center justify-between p-3 rounded-lg border ${medal?.bg || 'bg-white'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center justify-center w-8">
                                        {Icon ? (
                                            <Icon className={`w-6 h-6 ${medal.color}`} />
                                        ) : (
                                            <span className="text-gray-500 font-semibold">#{index + 1}</span>
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-sm">{user.user_name}</p>
                                        <p className="text-xs text-gray-500">
                                            {user.completed_tasks}/{user.total_tasks} Tasks • {user.total_hours}h
                                        </p>
                                    </div>
                                </div>
                                <Badge className="bg-blue-600 text-white">
                                    {getMetricValue(user)}
                                </Badge>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}