import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Lock, Eye, FileText } from 'lucide-react';

export default function FeatureToggler() {
  const [features, setFeatures] = useState([
    { id: 1, name: 'AI-Analyse', icon: Eye, enabled: true, tier: 'Pro' },
    { id: 2, name: 'Compliance Reports', icon: FileText, enabled: true, tier: 'Pro' },
    { id: 3, name: 'Advanced Search', icon: Eye, enabled: true, tier: 'Business' },
    { id: 4, name: 'Custom Branding', icon: Lock, enabled: false, tier: 'Enterprise' },
    { id: 5, name: 'API Access', icon: Lock, enabled: false, tier: 'Enterprise' },
    { id: 6, name: 'SSO Integration', icon: Lock, enabled: false, tier: 'Enterprise' }
  ]);

  const handleToggle = (id) => {
    setFeatures(features.map(f =>
      f.id === id ? { ...f, enabled: !f.enabled } : f
    ));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Feature-Zugriff</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {features.map(feature => (
            <div key={feature.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs">
              <div className="flex items-center gap-2 flex-1">
                <feature.icon className="w-3 h-3 text-gray-600" />
                <p className="font-medium text-gray-900">{feature.name}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">{feature.tier}</Badge>
                <Switch
                  checked={feature.enabled}
                  onChange={() => handleToggle(feature.id)}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}