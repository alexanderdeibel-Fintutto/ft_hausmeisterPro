import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Settings } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const WIDGET_TYPES = [
    { value: 'task_overview', label: 'Task-Übersicht', description: 'Zeigt abgeschlossene und offene Tasks' },
    { value: 'time_tracking', label: 'Zeiterfassung', description: 'Erfasste Stunden und Zeitstatistiken' },
    { value: 'project_progress', label: 'Projektfortschritt', description: 'Fortschritt aller Projekte' },
    { value: 'team_performance', label: 'Team-Performance', description: 'Leistung der Teammitglieder' }
];

export default function DashboardCustomizer({ user, selectedTeam, selectedProject }) {
    const [open, setOpen] = useState(false);
    const [selectedWidgets, setSelectedWidgets] = useState([]);
    const queryClient = useQueryClient();

    const { data: widgets = [] } = useQuery({
        queryKey: ['dashboardWidgets', user?.email],
        queryFn: () => base44.entities.DashboardWidget.filter({ user_email: user.email }),
        enabled: !!user
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.DashboardWidget.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['dashboardWidgets']);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.DashboardWidget.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['dashboardWidgets']);
        }
    });

    const handleToggleWidget = (widgetType, checked) => {
        if (checked) {
            setSelectedWidgets([...selectedWidgets, widgetType]);
        } else {
            setSelectedWidgets(selectedWidgets.filter(w => w !== widgetType));
        }
    };

    const handleSave = () => {
        // Remove widgets that are no longer selected
        widgets.forEach(widget => {
            if (!selectedWidgets.includes(widget.widget_type)) {
                deleteMutation.mutate(widget.id);
            }
        });

        // Add new widgets
        selectedWidgets.forEach((widgetType, idx) => {
            const exists = widgets.find(w => w.widget_type === widgetType);
            if (!exists) {
                createMutation.mutate({
                    user_email: user.email,
                    widget_type: widgetType,
                    config: {
                        team_id: selectedTeam || null,
                        project_id: selectedProject || null
                    },
                    position: {
                        x: 0,
                        y: idx,
                        width: 1,
                        height: 1
                    },
                    is_visible: true
                });
            }
        });

        setOpen(false);
    };

    React.useEffect(() => {
        if (open) {
            setSelectedWidgets(widgets.map(w => w.widget_type));
        }
    }, [open, widgets]);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Settings className="w-4 h-4 mr-2" />
                    Dashboard anpassen
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Dashboard anpassen</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <p className="text-sm text-gray-600">
                        Wählen Sie die Widgets aus, die in Ihrem Dashboard angezeigt werden sollen.
                    </p>
                    <div className="space-y-3">
                        {WIDGET_TYPES.map(widget => {
                            const isSelected = selectedWidgets.includes(widget.value);
                            return (
                                <div key={widget.value} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50">
                                    <Checkbox
                                        checked={isSelected}
                                        onCheckedChange={(checked) => handleToggleWidget(widget.value, checked)}
                                        id={widget.value}
                                    />
                                    <div className="flex-1">
                                        <Label htmlFor={widget.value} className="font-medium cursor-pointer">
                                            {widget.label}
                                        </Label>
                                        <p className="text-sm text-gray-600 mt-1">{widget.description}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                        <Button variant="outline" onClick={() => setOpen(false)}>
                            Abbrechen
                        </Button>
                        <Button onClick={handleSave}>
                            Speichern
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}