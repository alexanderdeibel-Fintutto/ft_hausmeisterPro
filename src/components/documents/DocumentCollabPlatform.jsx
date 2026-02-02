import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Users, Send, Heart, Share2, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentCollabPlatform({ document }) {
  const [collaborators, setCollaborators] = useState([]);
  const [newCollaborator, setNewCollaborator] = useState('');
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCollaborators();
    loadActivities();
  }, [document?.id]);

  const loadCollaborators = async () => {
    try {
      // Simulate loading collaborators
      setCollaborators([]);
      setIsLoading(false);
    } catch (error) {
      console.error('Load error:', error);
      setIsLoading(false);
    }
  };

  const loadActivities = async () => {
    try {
      // Simulate loading activity feed
      const mockActivities = [
        { id: 1, user: 'Max Müller', action: 'has viewed', time: '2 Minuten', icon: '👁️' },
        { id: 2, user: 'Anna Schmidt', action: 'has commented', time: '15 Minuten', icon: '💬' },
        { id: 3, user: 'Tom Weber', action: 'has shared', time: '1 Stunde', icon: '🔗' }
      ];
      setActivities(mockActivities);
    } catch (error) {
      console.error('Load error:', error);
    }
  };

  const handleAddCollaborator = async () => {
    if (!newCollaborator.trim()) {
      toast.error('Email erforderlich');
      return;
    }

    try {
      setCollaborators([...collaborators, { email: newCollaborator, role: 'viewer' }]);
      setNewCollaborator('');
      toast.success('Mitarbeiter hinzugefügt');
    } catch (error) {
      toast.error('Fehler beim Hinzufügen');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Users className="w-4 h-4" />
          Team-Zusammenarbeit
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add Collaborator */}
        <div className="flex gap-2">
          <Input
            placeholder="collaborator@example.com"
            value={newCollaborator}
            onChange={(e) => setNewCollaborator(e.target.value)}
            className="text-sm"
            onKeyPress={(e) => e.key === 'Enter' && handleAddCollaborator()}
          />
          <Button onClick={handleAddCollaborator} size="sm" className="gap-1">
            <Share2 className="w-3 h-3" />
            Hinzufügen
          </Button>
        </div>

        {/* Collaborators */}
        {collaborators.length > 0 ? (
          <div className="space-y-2">
            {collaborators.map((collab, idx) => (
              <div key={idx} className="p-2 bg-gray-50 rounded flex items-center justify-between text-xs">
                <p className="font-medium text-gray-900">{collab.email}</p>
                <Badge variant="secondary" className="text-xs">{collab.role}</Badge>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-xs py-2">Keine Mitarbeiter</p>
        )}

        {/* Activity Feed */}
        <div className="pt-3 border-t">
          <h4 className="text-xs font-bold text-gray-900 mb-2">Aktivität</h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {activities.map(activity => (
              <div key={activity.id} className="p-2 bg-blue-50 rounded text-xs">
                <p className="text-gray-900">
                  <span className="font-medium">{activity.user}</span> {activity.action}
                </p>
                <p className="text-gray-500 text-xs">{activity.time}</p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}