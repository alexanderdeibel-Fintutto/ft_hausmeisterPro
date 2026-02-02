import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit2, Trash2, Eye, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

export default function TemplateStore() {
  const [templates, setTemplates] = useState([
    { id: 1, name: 'Legal Contract', category: 'Legal', price: 29.99, sales: 145, status: 'published' },
    { id: 2, name: 'HR Onboarding', category: 'HR', price: 19.99, sales: 89, status: 'published' },
    { id: 3, name: 'Finance Report', category: 'Finance', price: 39.99, sales: 234, status: 'published' },
    { id: 4, name: 'Meeting Notes', category: 'General', price: 9.99, sales: 0, status: 'draft' }
  ]);

  const handlePublish = (id) => {
    setTemplates(templates.map(t =>
      t.id === id ? { ...t, status: 'published' } : t
    ));
    toast.success('Template veröffentlicht');
  };

  const handleDelete = (id) => {
    setTemplates(templates.filter(t => t.id !== id));
    toast.success('Template gelöscht');
  };

  const totalRevenue = templates.reduce((sum, t) => sum + (t.sales * t.price), 0);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-gray-900">Meine Templates</h3>
          <p className="text-xs text-gray-600">Umsatz: ${totalRevenue.toFixed(2)}</p>
        </div>
        <Button className="gap-2 text-xs">
          <Plus className="w-3 h-3" />
          Neu
        </Button>
      </div>

      {/* Templates List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {templates.map(template => (
          <Card key={template.id}>
            <CardContent className="pt-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-sm text-gray-900">{template.name}</p>
                    <Badge className={template.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'} >
                      {template.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-600">
                    <span>{template.category}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />
                      {template.price}
                    </span>
                    <span>•</span>
                    <span>{template.sales} Verkäufe</span>
                  </div>
                </div>

                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                    <Eye className="w-3 h-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                    <Edit2 className="w-3 h-3" />
                  </Button>
                  {template.status === 'draft' && (
                    <Button
                      onClick={() => handlePublish(template.id)}
                      size="sm"
                      className="h-7 px-2 text-xs gap-1"
                    >
                      Veröffentlichen
                    </Button>
                  )}
                  <Button
                    onClick={() => handleDelete(template.id)}
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0"
                  >
                    <Trash2 className="w-3 h-3 text-red-600" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}