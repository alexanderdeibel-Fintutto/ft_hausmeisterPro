import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, Mail, MessageSquare, HardDrive } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentIntegrationHub({ document }) {
  const [integrations, setIntegrations] = useState([]);
  const [selectedIntegration, setSelectedIntegration] = useState(null);

  const AVAILABLE_INTEGRATIONS = [
    { id: 'slack', name: 'Slack', icon: '💬', description: 'In Slack teilen' },
    { id: 'email', name: 'Email', icon: '✉️', description: 'Per Email senden' },
    { id: 'drive', name: 'Google Drive', icon: '📁', description: 'Zu Drive hochladen' },
    { id: 'notion', name: 'Notion', icon: '📝', description: 'Zu Notion-Seite hinzufügen' }
  ];

  const handleIntegrate = (intId) => {
    toast.success(`${AVAILABLE_INTEGRATIONS.find(i => i.id === intId)?.name} wird konfiguriert...`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Integration Hub
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {AVAILABLE_INTEGRATIONS.map(int => (
            <button
              key={int.id}
              onClick={() => handleIntegrate(int.id)}
              className="p-3 border border-gray-200 rounded hover:border-blue-300 hover:bg-blue-50 transition text-center"
            >
              <p className="text-2xl mb-1">{int.icon}</p>
              <p className="text-xs font-medium text-gray-900">{int.name}</p>
              <p className="text-xs text-gray-500 mt-1">{int.description}</p>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}