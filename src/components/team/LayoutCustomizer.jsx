import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Settings, Save } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const AVAILABLE_WIDGETS = [
  { id: 'overview', label: 'Übersicht & Statistiken' },
  { id: 'chat', label: 'Team-Chat' },
  { id: 'documents', label: 'Wissensdatenbank' },
  { id: 'analytics', label: 'Performance-Analytics' },
  { id: 'calendar', label: 'Kalender & Ereignisse' }
];

export default function LayoutCustomizer({ teamId, userRole }) {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedWidgets, setSelectedWidgets] = useState(['overview', 'chat', 'documents', 'analytics', 'calendar']);
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => {});
  }, []);

  const { data: layout } = useQuery({
    queryKey: ['dashboardLayout', teamId],
    queryFn: () => base44.entities.DashboardLayout.filter({ team_id: teamId }).then(items => items[0])
  });

  React.useEffect(() => {
    if (layout?.visible_widgets) {
      setSelectedWidgets(layout.visible_widgets);
    }
  }, [layout]);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.DashboardLayout.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboardLayout', teamId] });
      setIsEditing(false);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.DashboardLayout.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboardLayout', teamId] });
      setIsEditing(false);
    }
  });

  const handleSave = () => {
    if (!user) return;
    
    const data = {
      team_id: teamId,
      created_by_email: user.email,
      visible_widgets: selectedWidgets,
      layout_config: { columns: 'auto' }
    };

    if (layout?.id) {
      updateMutation.mutate({ id: layout.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const canEdit = userRole === 'admin' || userRole === 'lead';

  if (!canEdit && !isEditing) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Dashboard-Layout
          </span>
          {canEdit && (
            <Button
              size="sm"
              variant={isEditing ? 'destructive' : 'outline'}
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? 'Abbrechen' : 'Bearbeiten'}
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      {isEditing && (
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600">
            Wählen Sie die Widgets aus, die auf dem Dashboard sichtbar sein sollen:
          </p>
          <div className="space-y-3">
            {AVAILABLE_WIDGETS.map(widget => (
              <div key={widget.id} className="flex items-center gap-3">
                <Checkbox
                  id={widget.id}
                  checked={selectedWidgets.includes(widget.id)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedWidgets([...selectedWidgets, widget.id]);
                    } else {
                      setSelectedWidgets(selectedWidgets.filter(w => w !== widget.id));
                    }
                  }}
                />
                <Label htmlFor={widget.id} className="cursor-pointer">
                  {widget.label}
                </Label>
              </div>
            ))}
          </div>
          <Button onClick={handleSave} className="w-full bg-green-600 hover:bg-green-700">
            <Save className="w-4 h-4 mr-2" />
            Layout speichern
          </Button>
        </CardContent>
      )}
    </Card>
  );
}