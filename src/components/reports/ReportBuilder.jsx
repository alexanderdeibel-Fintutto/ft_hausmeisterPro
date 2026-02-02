import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Save, Wand2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ReportBuilder() {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        report_type: 'custom',
        metrics: [],
        visualizations: [],
        groupBy: '',
        is_public: false
    });
    const [user, setUser] = useState(null);
    const queryClient = useQueryClient();

    React.useEffect(() => {
        base44.auth.me().then(setUser);
    }, []);

    const { data: templates = [] } = useQuery({
        queryKey: ['reportTemplates'],
        queryFn: () => base44.entities.ReportTemplate.list('-created_date', 100)
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.ReportTemplate.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['reportTemplates']);
            toast.success('Report-Template erstellt');
            setFormData({
                name: '',
                description: '',
                report_type: 'custom',
                metrics: [],
                visualizations: [],
                groupBy: '',
                is_public: false
            });
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.ReportTemplate.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['reportTemplates']);
            toast.success('Template gelöscht');
        }
    });

    const availableMetrics = [
        { id: 'total_tasks', label: 'Anzahl Tasks' },
        { id: 'completed_tasks', label: 'Erledigte Tasks' },
        { id: 'total_hours', label: 'Gesamt Stunden' },
        { id: 'total_cost', label: 'Gesamt Kosten' },
        { id: 'total_revenue', label: 'Gesamt Umsatz' },
        { id: 'profit', label: 'Gewinn' },
        { id: 'profit_margin', label: 'Profit-Marge' },
        { id: 'user_count', label: 'Anzahl Benutzer' },
        { id: 'project_count', label: 'Anzahl Projekte' },
        { id: 'avg_completion_rate', label: 'Durchschn. Abschlussrate' }
    ];

    const availableVisualizations = [
        { id: 'bar_chart', label: 'Balkendiagramm' },
        { id: 'line_chart', label: 'Liniendiagramm' },
        { id: 'pie_chart', label: 'Kreisdiagramm' },
        { id: 'table', label: 'Tabelle' },
        { id: 'kpi_cards', label: 'KPI-Karten' }
    ];

    const handleMetricToggle = (metricId) => {
        setFormData(prev => ({
            ...prev,
            metrics: prev.metrics.includes(metricId)
                ? prev.metrics.filter(m => m !== metricId)
                : [...prev.metrics, metricId]
        }));
    };

    const handleVisualizationToggle = (vizId) => {
        setFormData(prev => ({
            ...prev,
            visualizations: prev.visualizations.includes(vizId)
                ? prev.visualizations.filter(v => v !== vizId)
                : [...prev.visualizations, vizId]
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!user) return;

        if (formData.metrics.length === 0) {
            toast.error('Bitte mindestens eine Metrik auswählen');
            return;
        }

        createMutation.mutate({
            name: formData.name,
            description: formData.description,
            report_type: formData.report_type,
            created_by_email: user.email,
            config: {
                metrics: formData.metrics,
                visualizations: formData.visualizations,
                groupBy: formData.groupBy,
                filters: {}
            },
            is_public: formData.is_public
        });
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Wand2 className="w-5 h-5" />
                        Benutzerdefinierten Report erstellen
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Report-Name *</Label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    placeholder="z.B. Quartals-Übersicht"
                                    required
                                />
                            </div>
                            <div>
                                <Label>Report-Typ</Label>
                                <Select value={formData.report_type} onValueChange={(v) => setFormData({...formData, report_type: v})}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="custom">Benutzerdefiniert</SelectItem>
                                        <SelectItem value="profitability">Profitabilität</SelectItem>
                                        <SelectItem value="time_tracking">Zeiterfassung</SelectItem>
                                        <SelectItem value="user_performance">Benutzerleistung</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div>
                            <Label>Beschreibung</Label>
                            <Textarea
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                                placeholder="Beschreiben Sie den Zweck dieses Reports..."
                                rows={2}
                            />
                        </div>

                        <div>
                            <Label className="mb-3 block">Metriken auswählen *</Label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {availableMetrics.map(metric => (
                                    <div key={metric.id} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={metric.id}
                                            checked={formData.metrics.includes(metric.id)}
                                            onCheckedChange={() => handleMetricToggle(metric.id)}
                                        />
                                        <label htmlFor={metric.id} className="text-sm cursor-pointer">
                                            {metric.label}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <Label className="mb-3 block">Visualisierungen</Label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {availableVisualizations.map(viz => (
                                    <div key={viz.id} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={viz.id}
                                            checked={formData.visualizations.includes(viz.id)}
                                            onCheckedChange={() => handleVisualizationToggle(viz.id)}
                                        />
                                        <label htmlFor={viz.id} className="text-sm cursor-pointer">
                                            {viz.label}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <Label>Gruppieren nach</Label>
                            <Select value={formData.groupBy} onValueChange={(v) => setFormData({...formData, groupBy: v})}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Optional" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={null}>Keine Gruppierung</SelectItem>
                                    <SelectItem value="project">Projekt</SelectItem>
                                    <SelectItem value="user">Benutzer</SelectItem>
                                    <SelectItem value="team">Team</SelectItem>
                                    <SelectItem value="week">Woche</SelectItem>
                                    <SelectItem value="month">Monat</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="is_public"
                                checked={formData.is_public}
                                onCheckedChange={(checked) => setFormData({...formData, is_public: checked})}
                            />
                            <label htmlFor="is_public" className="text-sm cursor-pointer">
                                Für alle Benutzer sichtbar machen
                            </label>
                        </div>

                        <Button type="submit" className="w-full">
                            <Save className="w-4 h-4 mr-2" />
                            Report-Template speichern
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Gespeicherte Templates</CardTitle>
                </CardHeader>
                <CardContent>
                    {templates.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">Noch keine Templates erstellt</p>
                    ) : (
                        <div className="space-y-3">
                            {templates.map(template => (
                                <div key={template.id} className="p-4 border rounded-lg">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className="font-semibold">{template.name}</h4>
                                                {template.is_public && (
                                                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                                                        Öffentlich
                                                    </span>
                                                )}
                                            </div>
                                            {template.description && (
                                                <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                                            )}
                                            <div className="flex gap-2 text-xs text-gray-500">
                                                <span>{template.config.metrics?.length || 0} Metriken</span>
                                                <span>•</span>
                                                <span>{template.config.visualizations?.length || 0} Visualisierungen</span>
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                if (confirm('Template wirklich löschen?')) {
                                                    deleteMutation.mutate(template.id);
                                                }
                                            }}
                                        >
                                            Löschen
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}