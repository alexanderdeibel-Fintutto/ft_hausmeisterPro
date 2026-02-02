import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, LinkIcon, Loader, Check, X } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentIntegrations({ document }) {
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  const AVAILABLE_INTEGRATIONS = [
    {
      id: 'slack',
      name: 'Slack',
      description: 'Teile Dokumente in Slack-Kanälen',
      icon: '💬'
    },
    {
      id: 'teams',
      name: 'Microsoft Teams',
      description: 'Teile Dokumente in Teams-Chats',
      icon: '👥'
    },
    {
      id: 'email',
      name: 'Email',
      description: 'Sende Dokument per Email',
      icon: '✉️'
    },
    {
      id: 'drive',
      name: 'Google Drive',
      description: 'Synchronisiere mit Google Drive',
      icon: '☁️'
    },
    {
      id: 'dropbox',
      name: 'Dropbox',
      description: 'Synchronisiere mit Dropbox',
      icon: '📦'
    }
  ];

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const handleIntegration = async (integrationId) => {
    setLoading(true);
    try {
      if (integrationId === 'email') {
        // Email integration
        const recipientEmail = prompt('Email-Adresse eingeben:');
        if (!recipientEmail) return;

        await base44.integrations.Core.SendEmail({
          to: recipientEmail,
          subject: `Dokument: ${document.title}`,
          body: `Lieber Nutzer,\n\n${user?.full_name} möchte das Dokument "${document.title}" mit Ihnen teilen.\n\nDatei-Link: ${document.file_url}\n\nBeste Grüße`
        });

        toast.success('Email versendet');
      } else {
        // Other integrations would require OAuth or backend setup
        toast.info(`${AVAILABLE_INTEGRATIONS.find(i => i.id === integrationId)?.name} Integration kommt bald`);
      }
    } catch (error) {
      console.error('Integration error:', error);
      toast.error('Fehler bei der Integration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Integrationen
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-2">
          {AVAILABLE_INTEGRATIONS.map(integration => (
            <div
              key={integration.id}
              className="p-3 border border-gray-200 rounded hover:bg-gray-50 flex items-center justify-between"
            >
              <div className="flex items-center gap-3 flex-1">
                <span className="text-xl">{integration.icon}</span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">{integration.name}</p>
                  <p className="text-xs text-gray-600">{integration.description}</p>
                </div>
              </div>
              <Button
                onClick={() => handleIntegration(integration.id)}
                disabled={loading}
                size="sm"
                variant="outline"
                className="gap-1"
              >
                {loading ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <LinkIcon className="w-4 h-4" />
                )}
              </Button>
            </div>
          ))}
        </div>

        <div className="mt-4 p-3 bg-blue-50 rounded text-xs text-blue-800">
          <p>
            <strong>Hinweis:</strong> Integrationen ermöglichen nahtlose Zusammenarbeit mit Ihren liebsten Tools.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}