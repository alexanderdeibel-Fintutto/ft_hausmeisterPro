import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';

export default function ProjectForm({ teams, onSubmit, onCancel, project }) {
    const [formData, setFormData] = useState(project || {
        team_id: '',
        name: '',
        description: '',
        start_date: '',
        end_date: '',
        status: 'planning',
        owner_email: '',
        color: '#3b82f6',
        progress: 0,
        hourly_rate: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{project ? 'Projekt bearbeiten' : 'Neues Projekt'}</CardTitle>
                <Button variant="ghost" size="icon" onClick={onCancel}>
                    <X className="w-4 h-4" />
                </Button>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label>Team</Label>
                        <Select value={formData.team_id} onValueChange={(value) => setFormData({...formData, team_id: value})}>
                            <SelectTrigger>
                                <SelectValue placeholder="Team auswählen" />
                            </SelectTrigger>
                            <SelectContent>
                                {teams.map(team => (
                                    <SelectItem key={team.id} value={team.id}>
                                        {team.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label>Projektname</Label>
                        <Input
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            placeholder="z.B. Website Relaunch"
                            required
                        />
                    </div>

                    <div>
                        <Label>Beschreibung</Label>
                        <Textarea
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            placeholder="Projektbeschreibung..."
                            rows={3}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>Startdatum</Label>
                            <Input
                                type="date"
                                value={formData.start_date}
                                onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                                required
                            />
                        </div>
                        <div>
                            <Label>Enddatum</Label>
                            <Input
                                type="date"
                                value={formData.end_date}
                                onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>Status</Label>
                            <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="planning">Planung</SelectItem>
                                    <SelectItem value="active">Aktiv</SelectItem>
                                    <SelectItem value="on_hold">Pausiert</SelectItem>
                                    <SelectItem value="completed">Abgeschlossen</SelectItem>
                                    <SelectItem value="cancelled">Abgebrochen</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label>Farbe</Label>
                            <Input
                                type="color"
                                value={formData.color}
                                onChange={(e) => setFormData({...formData, color: e.target.value})}
                            />
                        </div>
                    </div>

                    <div>
                        <Label>Stundensatz (€/h, optional)</Label>
                        <Input
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.hourly_rate}
                            onChange={(e) => setFormData({...formData, hourly_rate: e.target.value})}
                            placeholder="z.B. 85.00"
                        />
                        <p className="text-sm text-gray-500 mt-1">
                            Überschreibt Benutzer-Stundensätze für dieses Projekt
                        </p>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={onCancel}>
                            Abbrechen
                        </Button>
                        <Button type="submit">
                            {project ? 'Aktualisieren' : 'Erstellen'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}