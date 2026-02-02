import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Zap, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAIAutomationRules({ document }) {
  const [rules, setRules] = useState([
    { id: 1, name: 'Auto-Tag bei Upload', condition: 'document_uploaded', action: 'add_tags', enabled: true },
    { id: 2, name: 'Email bei Zugriff', condition: 'access_detected', action: 'send_notification', enabled: true },
    { id: 3, name: 'Archiv nach 30 Tagen', condition: 'date_threshold', action: 'auto_archive', enabled: false },
    { id: 4, name: 'OCR aktivieren', condition: 'is_image', action: 'run_ocr', enabled: true }
  ]);

  const handleToggleRule = (id) => {
    setRules(rules.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
    toast.success('Regel aktualisiert');
  };

  const handleRemoveRule = (id) => {
    setRules(rules.filter(r => r.id !== id));
    toast.success('Regel entfernt');
  };

  const enabledCount = rules.filter(r => r.enabled).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Automation ({enabledCount}/{rules.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {rules.map(rule => (
            <div key={rule.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs">
              <label className="flex items-center gap-2 flex-1 cursor-pointer">
                <Checkbox
                  checked={rule.enabled}
                  onChange={() => handleToggleRule(rule.id)}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{rule.name}</p>
                  <Badge variant="outline" className="text-xs mt-1">{rule.condition}</Badge>
                </div>
              </label>
              <Button
                onClick={() => handleRemoveRule(rule.id)}
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
              >
                <Trash2 className="w-3 h-3 text-red-600" />
              </Button>
            </div>
          ))}
        </div>

        <Button variant="outline" className="w-full gap-2 text-xs">
          <Plus className="w-3 h-3" />
          Neue Regel
        </Button>
      </CardContent>
    </Card>
  );
}