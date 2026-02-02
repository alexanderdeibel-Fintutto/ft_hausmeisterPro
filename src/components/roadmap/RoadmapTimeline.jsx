import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format, differenceInDays, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { Calendar, Flag, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import ProjectTimeOverview from '../time/ProjectTimeOverview';

export default function RoadmapTimeline({ projects, milestones, tasks }) {
    const getProjectDuration = (project) => {
        const start = parseISO(project.start_date);
        const end = parseISO(project.end_date);
        return differenceInDays(end, start);
    };

    const getProjectMilestones = (projectId) => {
        return milestones.filter(m => m.project_id === projectId).sort((a, b) => 
            new Date(a.target_date) - new Date(b.target_date)
        );
    };

    const getProjectTasks = (projectId) => {
        return tasks.filter(t => t.project_id === projectId);
    };

    const statusColors = {
        planning: 'bg-gray-100 text-gray-800 border-gray-300',
        active: 'bg-blue-100 text-blue-800 border-blue-300',
        on_hold: 'bg-yellow-100 text-yellow-800 border-yellow-300',
        completed: 'bg-green-100 text-green-800 border-green-300',
        cancelled: 'bg-red-100 text-red-800 border-red-300'
    };

    const milestoneStatusIcons = {
        pending: <Clock className="w-4 h-4 text-gray-500" />,
        in_progress: <Clock className="w-4 h-4 text-blue-500" />,
        completed: <CheckCircle2 className="w-4 h-4 text-green-500" />,
        missed: <Clock className="w-4 h-4 text-red-500" />
    };

    return (
        <div className="space-y-6">
            {projects.map(project => {
                const projectMilestones = getProjectMilestones(project.id);
                const projectTasks = getProjectTasks(project.id);
                const completedTasks = projectTasks.filter(t => t.status === 'completed').length;
                const totalTasks = projectTasks.length;
                const calculatedProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

                return (
                    <Card key={project.id} className="p-6">
                        <div className="space-y-4">
                            {/* Project Header */}
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-xl font-semibold">{project.name}</h3>
                                        <Badge className={statusColors[project.status]}>
                                            {project.status === 'planning' && 'Planung'}
                                            {project.status === 'active' && 'Aktiv'}
                                            {project.status === 'on_hold' && 'Pausiert'}
                                            {project.status === 'completed' && 'Abgeschlossen'}
                                            {project.status === 'cancelled' && 'Abgebrochen'}
                                        </Badge>
                                    </div>
                                    <p className="text-gray-600 text-sm">{project.description}</p>
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {format(parseISO(project.start_date), 'dd.MM.yyyy', { locale: de })} - {format(parseISO(project.end_date), 'dd.MM.yyyy', { locale: de })}
                                        </span>
                                        <span>
                                            {getProjectDuration(project)} Tage
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold" style={{ color: project.color || '#3b82f6' }}>
                                        {calculatedProgress}%
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {completedTasks}/{totalTasks} Tasks
                                    </div>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                    className="h-2 rounded-full transition-all"
                                    style={{ 
                                        width: `${calculatedProgress}%`,
                                        backgroundColor: project.color || '#3b82f6'
                                    }}
                                />
                            </div>

                            {/* Timeline */}
                            <div className="relative pt-4">
                                {/* Timeline Line */}
                                <div className="absolute left-0 right-0 h-1 bg-gray-200 top-8" />
                                
                                {/* Milestones */}
                                <div className="relative flex justify-between">
                                    {projectMilestones.length > 0 ? (
                                        projectMilestones.map((milestone, idx) => (
                                            <div key={milestone.id} className="flex flex-col items-center" style={{ flex: 1 }}>
                                                <div 
                                                    className={`w-4 h-4 rounded-full border-4 z-10 ${
                                                        milestone.status === 'completed' ? 'bg-green-500 border-green-200' :
                                                        milestone.status === 'in_progress' ? 'bg-blue-500 border-blue-200' :
                                                        milestone.status === 'missed' ? 'bg-red-500 border-red-200' :
                                                        'bg-gray-300 border-gray-200'
                                                    }`}
                                                />
                                                <div className="mt-3 text-center">
                                                    <div className="flex items-center gap-1 justify-center mb-1">
                                                        <Flag className="w-3 h-3" />
                                                        {milestoneStatusIcons[milestone.status]}
                                                    </div>
                                                    <div className="text-xs font-medium">{milestone.title}</div>
                                                    <div className="text-xs text-gray-500">
                                                        {format(parseISO(milestone.target_date), 'dd.MM.yyyy', { locale: de })}
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center text-sm text-gray-500 py-4 w-full">
                                            Keine Meilensteine definiert
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Time Tracking Overview */}
                            <div className="mt-4 pt-4 border-t">
                                <ProjectTimeOverview projectId={project.id} />
                            </div>
                        </div>
                    </Card>
                );
            })}
        </div>
    );
}