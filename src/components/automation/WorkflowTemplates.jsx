import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Copy, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function WorkflowTemplates() {
  const [templates] = useState([
    {
      id: 1,
      name: 'Auto-Archive on Upload',
      description: 'Documents > 30 days auto-archived',
      steps: 4,
      category: 'Document',
      usage: 234
    },
    {
      id: 2,
      name: 'Approval Routing',
      description: 'Automatic approval workflow',
      steps: 6,
      category: 'Approval',
      usage: 512
    },
    {
      id: 3,
      name: 'Compliance Check',
      description: 'Check compliance on creation',
      steps: 5,
      category: 'Compliance',
      usage: 156
    },
    {
      id: 4,
      name: 'Daily Report Generation',
      description: 'Generate & send daily reports',
      steps: 4,
      category: 'Report',
      usage: 89
    }
  ]);

  const handleUseTemplate = (template) => {
    toast.success(`"${template.name}" geladen`);
  };

  const handlePreview = (template) => {
    toast.info(`Vorschau: ${template.name}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Workflow Templates ({templates.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {templates.map(template => (
            <div key={template.id} className="p-2 bg-gray-50 rounded border text-xs">
              <div className="flex items-start justify-between mb-1">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{template.name}</p>
                  <p className="text-gray-600 text-xs">{template.description}</p>
                </div>
                <Badge variant="outline" className="text-xs">{template.category}</Badge>
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-gray-500">⚙️ {template.steps} Schritte</span>
                <span className="text-gray-500">📊 {template.usage}x genutzt</span>
              </div>

              <div className="flex gap-1">
                <Button
                  onClick={() => handlePreview(template)}
                  size="sm"
                  variant="outline"
                  className="flex-1 h-6 text-xs gap-1"
                >
                  <Eye className="w-3 h-3" />
                  Vorschau
                </Button>
                <Button
                  onClick={() => handleUseTemplate(template)}
                  size="sm"
                  className="flex-1 h-6 text-xs gap-1"
                >
                  <Copy className="w-3 h-3" />
                  Nutzen
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}