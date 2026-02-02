import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AuthGuard from '../components/AuthGuard';
import TeamCreator from '../components/rbac/TeamCreator';
import RoleManager from '../components/rbac/RoleManager';
import UserRoleAssignment from '../components/rbac/UserRoleAssignment';
import TeamMemberManager from '../components/team/TeamMemberManager';
import { Shield, Users, Settings } from 'lucide-react';

export default function TeamAdmin() {
    const [selectedTeam, setSelectedTeam] = useState('');

    const { data: teams = [] } = useQuery({
        queryKey: ['teams'],
        queryFn: () => base44.entities.Team.list()
    });

    return (
        <AuthGuard>
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            Team- & Rollenverwaltung
                        </h1>
                        <p className="text-gray-600">
                            Verwalten Sie Teams, Rollen und Berechtigungen für Ihre Organisation
                        </p>
                    </div>

                    <div className="mb-6">
                        <label className="text-sm font-medium mb-2 block">Team auswählen</label>
                        <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                            <SelectTrigger className="max-w-md">
                                <SelectValue placeholder="Team für Verwaltung auswählen..." />
                            </SelectTrigger>
                            <SelectContent>
                                {teams.map(team => (
                                    <SelectItem key={team.id} value={team.id}>
                                        <div className="flex items-center gap-2">
                                            <div 
                                                className="w-3 h-3 rounded-full" 
                                                style={{ backgroundColor: team.color || '#3b82f6' }}
                                            />
                                            {team.name}
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <Tabs defaultValue="teams" className="space-y-6">
                        <TabsList>
                            <TabsTrigger value="teams" className="flex items-center gap-2">
                                <Users className="w-4 h-4" />
                                Teams
                            </TabsTrigger>
                            <TabsTrigger value="roles" className="flex items-center gap-2" disabled={!selectedTeam}>
                                <Shield className="w-4 h-4" />
                                Rollen
                            </TabsTrigger>
                            <TabsTrigger value="members" className="flex items-center gap-2" disabled={!selectedTeam}>
                                <Users className="w-4 h-4" />
                                Mitglieder
                            </TabsTrigger>
                            <TabsTrigger value="assignments" className="flex items-center gap-2" disabled={!selectedTeam}>
                                <Settings className="w-4 h-4" />
                                Zuweisungen
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="teams" className="space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <TeamCreator onTeamCreated={(team) => setSelectedTeam(team.id)} />
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold">Bestehende Teams</h3>
                                    {teams.map(team => (
                                        <div 
                                            key={team.id} 
                                            className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                                            onClick={() => setSelectedTeam(team.id)}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div 
                                                    className="w-4 h-4 rounded-full" 
                                                    style={{ backgroundColor: team.color || '#3b82f6' }}
                                                />
                                                <div className="flex-1">
                                                    <h4 className="font-semibold">{team.name}</h4>
                                                    {team.description && (
                                                        <p className="text-sm text-gray-600 mt-1">{team.description}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {teams.length === 0 && (
                                        <div className="text-center py-8 text-gray-500">
                                            Noch keine Teams erstellt
                                        </div>
                                    )}
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="roles">
                            {selectedTeam ? (
                                <RoleManager teamId={selectedTeam} />
                            ) : (
                                <div className="text-center py-12 text-gray-500">
                                    Bitte wählen Sie ein Team aus
                                </div>
                            )}
                        </TabsContent>

                        <TabsContent value="members">
                            {selectedTeam ? (
                                <TeamMemberManager teamId={selectedTeam} />
                            ) : (
                                <div className="text-center py-12 text-gray-500">
                                    Bitte wählen Sie ein Team aus
                                </div>
                            )}
                        </TabsContent>

                        <TabsContent value="assignments">
                            {selectedTeam ? (
                                <UserRoleAssignment teamId={selectedTeam} />
                            ) : (
                                <div className="text-center py-12 text-gray-500">
                                    Bitte wählen Sie ein Team aus
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </AuthGuard>
    );
}