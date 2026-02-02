import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AuthGuard from '../components/AuthGuard';
import RoadmapTimeline from '../components/roadmap/RoadmapTimeline';
import ProjectForm from '../components/roadmap/ProjectForm';
import MilestoneManager from '../components/roadmap/MilestoneManager';
import FileUploader from '../components/documents/FileUploader';
import DocumentList from '../components/documents/DocumentList';
import { Plus, LayoutDashboard, List, FileText } from 'lucide-react';

export default function ProjectRoadmap() {
    const [selectedTeam, setSelectedTeam] = useState('all');
    const [showProjectForm, setShowProjectForm] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [selectedProject, setSelectedProject] = useState(null);
    const [view, setView] = useState('timeline');

    const queryClient = useQueryClient();

    const { data: teams = [] } = useQuery({
        queryKey: ['teams'],
        queryFn: () => base44.entities.Team.list()
    });

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const { data: milestones = [] } = useQuery({
        queryKey: ['milestones'],
        queryFn: () => base44.entities.Milestone.list()
    });

    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks'],
        queryFn: () => base44.entities.Task.list()
    });

    const createProjectMutation = useMutation({
        mutationFn: (data) => base44.entities.Project.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['projects']);
            setShowProjectForm(false);
            setEditingProject(null);
        }
    });

    const updateProjectMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.Project.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['projects']);
            setShowProjectForm(false);
            setEditingProject(null);
        }
    });

    const deleteProjectMutation = useMutation({
        mutationFn: (id) => base44.entities.Project.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['projects']);
            setSelectedProject(null);
        }
    });

    const handleProjectSubmit = (data) => {
        if (editingProject) {
            updateProjectMutation.mutate({ id: editingProject.id, data });
        } else {
            createProjectMutation.mutate(data);
        }
    };

    const filteredProjects = selectedTeam === 'all' 
        ? projects 
        : projects.filter(p => p.team_id === selectedTeam);

    const sortedProjects = [...filteredProjects].sort((a, b) => 
        new Date(a.start_date) - new Date(b.start_date)
    );

    return (
        <AuthGuard>
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Projekt-Roadmap</h1>
                            <p className="text-gray-600 mt-1">
                                Visualisieren Sie Projekte, Meilensteine und Abhängigkeiten
                            </p>
                        </div>
                        <Button onClick={() => {
                            setEditingProject(null);
                            setShowProjectForm(true);
                        }}>
                            <Plus className="w-4 h-4 mr-2" />
                            Neues Projekt
                        </Button>
                    </div>

                    {/* Filters */}
                    <div className="flex items-center gap-4 mb-6">
                        <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                            <SelectTrigger className="w-48">
                                <SelectValue placeholder="Team filtern" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Alle Teams</SelectItem>
                                {teams.map(team => (
                                    <SelectItem key={team.id} value={team.id}>
                                        {team.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <div className="flex gap-2 ml-auto">
                            <Button
                                variant={view === 'timeline' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setView('timeline')}
                            >
                                <LayoutDashboard className="w-4 h-4 mr-2" />
                                Timeline
                            </Button>
                            <Button
                                variant={view === 'list' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setView('list')}
                            >
                                <List className="w-4 h-4 mr-2" />
                                Liste
                            </Button>
                        </div>
                    </div>

                    {/* Project Form */}
                    {showProjectForm && (
                        <div className="mb-6">
                            <ProjectForm
                                teams={teams}
                                project={editingProject}
                                onSubmit={handleProjectSubmit}
                                onCancel={() => {
                                    setShowProjectForm(false);
                                    setEditingProject(null);
                                }}
                            />
                        </div>
                    )}

                    {/* Content */}
                    {selectedProject ? (
                        <div className="space-y-6">
                            <Button variant="outline" onClick={() => setSelectedProject(null)}>
                                ← Zurück
                            </Button>
                            <Tabs defaultValue="overview">
                                <TabsList>
                                    <TabsTrigger value="overview">Übersicht</TabsTrigger>
                                    <TabsTrigger value="documents">
                                        <FileText className="w-4 h-4 mr-2" />
                                        Dokumente
                                    </TabsTrigger>
                                </TabsList>
                                <TabsContent value="overview">
                                    <MilestoneManager
                                        project={selectedProject}
                                        milestones={milestones.filter(m => m.project_id === selectedProject.id)}
                                    />
                                </TabsContent>
                                <TabsContent value="documents" className="space-y-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <FileUploader entityType="Project" entityId={selectedProject.id} />
                                        <DocumentList entityType="Project" entityId={selectedProject.id} />
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </div>
                    ) : view === 'timeline' ? (
                        <RoadmapTimeline
                            projects={sortedProjects}
                            milestones={milestones}
                            tasks={tasks}
                            onProjectClick={(project) => setSelectedProject(project)}
                        />
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {sortedProjects.map(project => {
                                const projectMilestones = milestones.filter(m => m.project_id === project.id);
                                return (
                                    <div key={project.id} onClick={() => setSelectedProject(project)} className="cursor-pointer">
                                        <MilestoneManager
                                            project={project}
                                            milestones={projectMilestones}
                                        />
                                    </div>
                                );
                            })}
                            {sortedProjects.length === 0 && (
                                <div className="col-span-2 text-center py-12 text-gray-500">
                                    Keine Projekte vorhanden. Erstellen Sie Ihr erstes Projekt!
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AuthGuard>
    );
}