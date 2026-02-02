import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Copy, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function ThemeBuilder() {
  const [themes, setThemes] = useState([
    { id: 1, name: 'Professional Blue', colors: ['#3b82f6', '#1e40af', '#dbeafe'], status: 'active' },
    { id: 2, name: 'Modern Green', colors: ['#10b981', '#047857', '#d1fae5'], status: 'inactive' },
    { id: 3, name: 'Sunset Orange', colors: ['#f97316', '#ea580c', '#fed7aa'], status: 'inactive' }
  ]);

  const handleCreateTheme = () => {
    const newTheme = {
      id: Math.max(...themes.map(t => t.id), 0) + 1,
      name: 'New Theme',
      colors: ['#3b82f6', '#10b981', '#f59e0b'],
      status: 'inactive'
    };
    setThemes([...themes, newTheme]);
    toast.success('Theme erstellt');
  };

  const handleDuplicate = (id) => {
    const theme = themes.find(t => t.id === id);
    if (theme) {
      const newTheme = {
        ...theme,
        id: Math.max(...themes.map(t => t.id), 0) + 1,
        name: `${theme.name} (Kopie)`
      };
      setThemes([...themes, newTheme]);
      toast.success('Theme dupliziert');
    }
  };

  const handleDelete = (id) => {
    setThemes(themes.filter(t => t.id !== id));
    toast.success('Theme gelöscht');
  };

  const handleSetActive = (id) => {
    setThemes(themes.map(t =>
      t.id === id ? { ...t, status: 'active' } : { ...t, status: 'inactive' }
    ));
    toast.success('Theme aktiviert');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span>Themes ({themes.length})</span>
          <Button onClick={handleCreateTheme} size="sm" className="gap-1 text-xs">
            <Plus className="w-3 h-3" />
            Neu
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {themes.map(theme => (
            <div key={theme.id} className="p-2 bg-gray-50 rounded text-xs border">
              <div className="flex items-center justify-between mb-2">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{theme.name}</p>
                  <div className="flex gap-1 mt-1">
                    {theme.colors.map((color, idx) => (
                      <div
                        key={idx}
                        className="w-5 h-5 rounded border border-gray-300"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
                {theme.status === 'active' && (
                  <Badge className="bg-green-100 text-green-800">Aktiv</Badge>
                )}
              </div>

              <div className="flex gap-1">
                {theme.status !== 'active' && (
                  <Button
                    onClick={() => handleSetActive(theme.id)}
                    size="sm"
                    className="flex-1 h-6 text-xs"
                  >
                    <Eye className="w-3 h-3" />
                  </Button>
                )}
                <Button
                  onClick={() => handleDuplicate(theme.id)}
                  size="sm"
                  variant="ghost"
                  className="flex-1 h-6 text-xs"
                >
                  <Copy className="w-3 h-3" />
                </Button>
                <Button
                  onClick={() => handleDelete(theme.id)}
                  size="sm"
                  variant="ghost"
                  className="flex-1 h-6 text-xs"
                >
                  <Trash2 className="w-3 h-3 text-red-600" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}