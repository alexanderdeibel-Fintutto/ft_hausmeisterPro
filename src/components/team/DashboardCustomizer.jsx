import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { 
    Settings, Sparkles, Plus, Trash2, Layout, 
    Grid, User, Briefcase, Users, Loader2
} from 'lucide-react';
import { toast } from 'sonner';

const AVAILABLE_WIDGETS = [
    { type: 'metrics_overview', label: 'Metriken-Übersicht', icon: Grid, category: 'overview' },
    { type: 'leaderboard_completion', label: 'Top nach Abschlussrate', icon: Users, category: 'leaderboard' },
    { type: 'leaderboard_tasks', label: 'Top nach Tasks', icon: Users, category: 'leaderboard' },
    { type: 'leaderboard_ontime', label: 'Top nach Pünktlichkeit', icon: Users, category: 'leaderboard' },
    { type: 'leaderboard_highpriority', label: 'Top nach High-Priority', icon: Users, category: 'leaderboard' },
    { type: 'project_performance', label: 'Projekt-Performance', icon: Briefcase, category: 'performance' },
    { type: 'user_performance', label: 'Benutzer-Performance', icon: User, category: 'performance' },
    { type: 'team_health', label: 'Team-Gesundheit', icon: Users, category: 'health' },
    { type: 'risk_alerts', label: 'Risikowarnungen', icon: Users, category: 'health' },
    { type: 'ai_insights', label: 'KI-Insights', icon: Sparkles, category: 'ai' },
    { type: 'time_distribution', label: 'Zeitverteilung', icon: Grid, category: 'analytics' },
    { type: 'task_status_chart', label: 'Task-Status Chart', icon: Grid, category: 'analytics' }
];

export default function DashboardCustomizer({ currentConfig, onConfigChange }) {
    const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
    const [suggestions, setSuggestions] = useState(null);
    const [selectedWidgets, setSelectedWidgets] = useState(
        currentConfig?.widgets?.map(w => w.type) || []
    );
    const [viewMode, setViewMode] = useState(currentConfig?.view_mode || 'aggregated');

    const queryClient = useQueryClient();

    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me()
    });

    const saveConfigMutation = useMutation({
        mutationFn: async (config) => {
            if (currentConfig?.id) {
                return base44.entities.DashboardConfig.update(currentConfig.id, config);
            } else {
                return base44.entities.DashboardConfig.create(config);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['dashboardConfig']);
            toast.success('Dashboard-Konfiguration gespeichert');
            if (onConfigChange) onConfigChange();
        },
        onError: () => {
            toast.error('Fehler beim Speichern');
        }
    });

    const handleGetSuggestions = async () => {
        setIsLoadingSuggestions(true);
        try {
            const response = await base44.functions.invoke('suggestDashboardWidgets', {});
            if (response.data.success) {
                setSuggestions(response.data);
                toast.success('KI-Vorschläge geladen');
            }
        } catch (error) {
            toast.error('Fehler beim Laden der Vorschläge');
        } finally {
            setIsLoadingSuggestions(false);
        }
    };

    const handleToggleWidget = (widgetType) => {
        setSelectedWidgets(prev => 
            prev.includes(widgetType)
                ? prev.filter(w => w !== widgetType)
                : [...prev, widgetType]
        );
    };

    const handleApplySuggestion = (widgetType) => {
        if (!selectedWidgets.includes(widgetType)) {
            setSelectedWidgets(prev => [...prev, widgetType]);
            toast.success('Widget hinzugefügt');
        }
    };

    const handleSave = () => {
        const widgets = selectedWidgets.map((type, index) => ({
            id: `widget-${type}-${index}`,
            type: type,
            position: { x: 0, y: index, width: 12, height: 1 },
            config: {}
        }));

        const config = {
            user_email: user.email,
            dashboard_type: 'team_performance',
            view_mode: viewMode,
            widgets: widgets,
            is_default: !currentConfig
        };

        saveConfigMutation.mutate(config);
    };

    const handleReset = () => {
        setSelectedWidgets([]);
        setViewMode('aggregated');
        toast.success('Konfiguration zurückgesetzt');
    };

    const groupedWidgets = AVAILABLE_WIDGETS.reduce((acc, widget) => {
        if (!acc[widget.category]) acc[widget.category] = [];
        acc[widget.category].push(widget);
        return acc;
    }, {});

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Settings className="w-5 h-5" />
                        Dashboard anpassen
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <label className="text-sm font-semibold mb-2 block">Ansichtsmodus</label>
                        <div className="flex gap-2">
                            <Button
                                variant={viewMode === 'aggregated' ? 'default' : 'outline'}
                                onClick={() => setViewMode('aggregated')}
                                size="sm"
                            >
                                <Layout className="w-4 h-4 mr-2" />
                                Aggregiert
                            </Button>
                            <Button
                                variant={viewMode === 'by_project' ? 'default' : 'outline'}
                                onClick={() => setViewMode('by_project')}
                                size="sm"
                            >
                                <Briefcase className="w-4 h-4 mr-2" />
                                Pro Projekt
                            </Button>
                            <Button
                                variant={viewMode === 'by_member' ? 'default' : 'outline'}
                                onClick={() => setViewMode('by_member')}
                                size="sm"
                            >
                                <User className="w-4 h-4 mr-2" />
                                Pro Mitglied
                            </Button>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button
                            onClick={handleGetSuggestions}
                            disabled={isLoadingSuggestions}
                            variant="outline"
                            className="flex-1"
                        >
                            {isLoadingSuggestions ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Sparkles className="w-4 h-4 mr-2" />
                            )}
                            KI-Vorschläge
                        </Button>
                        <Button onClick={handleSave} disabled={saveConfigMutation.isPending}>
                            Speichern
                        </Button>
                        <Button onClick={handleReset} variant="outline">
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Tabs defaultValue="widgets" className="space-y-4">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="widgets">Widgets auswählen</TabsTrigger>
                    <TabsTrigger value="suggestions">KI-Vorschläge</TabsTrigger>
                </TabsList>

                <TabsContent value="widgets" className="space-y-4">
                    {Object.entries(groupedWidgets).map(([category, widgets]) => (
                        <Card key={category}>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm capitalize">
                                    {category === 'overview' ? 'Übersicht' :
                                     category === 'leaderboard' ? 'Leaderboards' :
                                     category === 'performance' ? 'Performance' :
                                     category === 'health' ? 'Gesundheit' :
                                     category === 'ai' ? 'KI' : 'Analysen'}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {widgets.map(widget => {
                                        const Icon = widget.icon;
                                        return (
                                            <div 
                                                key={widget.type}
                                                className="flex items-center justify-between p-2 hover:bg-gray-50 rounded"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Checkbox
                                                        checked={selectedWidgets.includes(widget.type)}
                                                        onCheckedChange={() => handleToggleWidget(widget.type)}
                                                    />
                                                    <Icon className="w-4 h-4 text-gray-500" />
                                                    <span className="text-sm">{widget.label}</span>
                                                </div>
                                                {selectedWidgets.includes(widget.type) && (
                                                    <Badge className="bg-blue-100 text-blue-800">Aktiv</Badge>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </TabsContent>

                <TabsContent value="suggestions">
                    {!suggestions ? (
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                <p className="text-gray-500">
                                    Klicken Sie auf "KI-Vorschläge", um personalisierte Widget-Empfehlungen zu erhalten
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            <Card className="bg-blue-50 border-blue-200">
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-sm text-blue-900">Ihr Profil</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-blue-800">
                                        {suggestions.ai_suggestions.user_profile_summary}
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">Empfohlene Widgets</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {suggestions.ai_suggestions.recommended_widgets
                                        .sort((a, b) => b.priority - a.priority)
                                        .map((rec, idx) => {
                                            const widget = AVAILABLE_WIDGETS.find(w => w.type === rec.widget_type);
                                            const Icon = widget?.icon || Grid;
                                            const isSelected = selectedWidgets.includes(rec.widget_type);

                                            return (
                                                <div key={idx} className="p-4 border rounded-lg">
                                                    <div className="flex items-start justify-between mb-2">
                                                        <div className="flex items-center gap-3">
                                                            <Icon className="w-5 h-5 text-blue-600" />
                                                            <div>
                                                                <h4 className="font-semibold text-sm">
                                                                    {widget?.label || rec.widget_type}
                                                                </h4>
                                                                <Badge className="mt-1 bg-purple-100 text-purple-800">
                                                                    Priorität {rec.priority}/5
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                        <Button
                                                            size="sm"
                                                            onClick={() => handleApplySuggestion(rec.widget_type)}
                                                            disabled={isSelected}
                                                        >
                                                            {isSelected ? (
                                                                'Aktiv'
                                                            ) : (
                                                                <>
                                                                    <Plus className="w-4 h-4 mr-1" />
                                                                    Hinzufügen
                                                                </>
                                                            )}
                                                        </Button>
                                                    </div>
                                                    <p className="text-sm text-gray-600">{rec.reason}</p>
                                                </div>
                                            );
                                        })}
                                </CardContent>
                            </Card>

                            {suggestions.ai_suggestions.layout_recommendations?.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">Layout-Empfehlungen</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ul className="space-y-2">
                                            {suggestions.ai_suggestions.layout_recommendations.map((tip, idx) => (
                                                <li key={idx} className="flex items-start gap-2 text-sm">
                                                    <span className="text-blue-600">•</span>
                                                    <span>{tip}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                </Card>
                            )}

                            {suggestions.ai_suggestions.personalization_tips?.length > 0 && (
                                <Card className="bg-green-50 border-green-200">
                                    <CardHeader>
                                        <CardTitle className="text-base text-green-900">
                                            Personalisierungs-Tipps
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ul className="space-y-2">
                                            {suggestions.ai_suggestions.personalization_tips.map((tip, idx) => (
                                                <li key={idx} className="flex items-start gap-2 text-sm text-green-800">
                                                    <span className="text-green-600">✓</span>
                                                    <span>{tip}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    )}
                </TabsContent>
            </Tabs>

            <Card className="bg-gray-50">
                <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Ausgewählte Widgets ({selectedWidgets.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    {selectedWidgets.length === 0 ? (
                        <p className="text-sm text-gray-500">Keine Widgets ausgewählt</p>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {selectedWidgets.map(type => {
                                const widget = AVAILABLE_WIDGETS.find(w => w.type === type);
                                return (
                                    <Badge key={type} className="bg-blue-100 text-blue-800">
                                        {widget?.label || type}
                                    </Badge>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}