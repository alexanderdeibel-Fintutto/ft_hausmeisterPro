import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertTriangle, Plus, Trash2, Loader } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentDLPPolicies({ document }) {
  const [policies, setPolicies] = useState([
    { id: 1, name: 'Kreditkartennummern erkennen', enabled: true, type: 'pattern' },
    { id: 2, name: 'Sozialversicherungsnummern', enabled: true, type: 'pattern' },
    { id: 3, name: 'Bankkontonummern', enabled: true, type: 'pattern' },
    { id: 4, name: 'Passwörter blockieren', enabled: true, type: 'keyword' },
    { id: 5, name: 'E-Mail-Adressen maskieren', enabled: false, type: 'pattern' }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleTogglePolicy = async (id) => {
    setPolicies(policies.map(p =>
      p.id === id ? { ...p, enabled: !p.enabled } : p
    ));
    toast.success('Policy aktualisiert');
  };

  const handleRemovePolicy = (id) => {
    setPolicies(policies.filter(p => p.id !== id));
    toast.success('Policy entfernt');
  };

  const enabledCount = policies.filter(p => p.enabled).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          DLP-Richtlinien ({enabledCount}/{policies.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${(enabledCount / policies.length) * 100}%` }}
          />
        </div>

        {/* Policies List */}
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {policies.map(policy => (
            <div key={policy.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <label className="flex items-center gap-2 flex-1 cursor-pointer">
                <Checkbox
                  checked={policy.enabled}
                  onChange={() => handleTogglePolicy(policy.id)}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-900">{policy.name}</p>
                  <Badge variant="outline" className="text-xs mt-1">{policy.type}</Badge>
                </div>
              </label>
              <Button
                onClick={() => handleRemovePolicy(policy.id)}
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
              >
                <Trash2 className="w-3 h-3 text-red-600" />
              </Button>
            </div>
          ))}
        </div>

        {/* Add Policy Button */}
        <Button
          variant="outline"
          className="w-full gap-2 text-xs"
        >
          <Plus className="w-3 h-3" />
          Neue Richtlinie
        </Button>

        {/* Info */}
        <div className="p-2 bg-yellow-50 rounded border border-yellow-200 text-xs text-yellow-800">
          {enabledCount} aktive Richtlinien schützen vor Datenlecks
        </div>
      </CardContent>
    </Card>
  );
}