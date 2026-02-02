import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users, Activity } from 'lucide-react';

export default function DocumentRealTimeCollaboration({ documentId }) {
  const [activeUsers, setActiveUsers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCollaborationData();
    
    // Subscribe to real-time updates
    const unsubscribe = base44.entities.DocumentShare.subscribe((event) => {
      if (event.type === 'update') {
        loadCollaborationData();
      }
    });

    return unsubscribe;
  }, [documentId]);

  const loadCollaborationData = async () => {
    try {
      setLoading(true);
      const shares = await base44.asServiceRole.entities.DocumentShare.filter(
        { document_id: documentId, status: 'active' },
        '-created_date',
        10
      );

      if (shares) {
        // Mock active users based on recent shares
        setActiveUsers(
          shares.slice(0, 5).map(share => ({
            email: share.shared_with_email,
            initials: share.shared_with_email?.split('@')[0].substring(0, 2).toUpperCase(),
            status: 'online'
          }))
        );

        // Mock activities
        setActivities(
          shares.slice(0, 3).map((share, idx) => ({
            id: share.id,
            user: share.shared_with_email,
            action: idx === 0 ? 'viewed' : idx === 1 ? 'commented' : 'shared',
            timestamp: share.created_date
          }))
        );
      }
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-4 text-gray-500 text-sm">Lädt...</div>;
  }

  const getActivityLabel = (action) => {
    const labels = {
      viewed: 'hat Dokument angesehen',
      commented: 'hat kommentiert',
      edited: 'hat bearbeitet',
      shared: 'hat geteilt'
    };
    return labels[action] || action;
  };

  return (
    <div className="space-y-4">
      {/* Active Users */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Users className="w-4 h-4" />
            Aktive Nutzer ({activeUsers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activeUsers.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {activeUsers.map((user, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs bg-blue-100 text-blue-800">
                      {user.initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-gray-700">{user.email}</span>
                  <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                    Online
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 text-xs py-3">Keine aktiven Nutzer</p>
          )}
        </CardContent>
      </Card>

      {/* Activity Feed */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Aktivitäten
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activities.length > 0 ? (
            <div className="space-y-3">
              {activities.map(activity => (
                <div key={activity.id} className="flex items-start gap-3 pb-3 border-b last:border-b-0">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900">
                      {activity.user}
                    </p>
                    <p className="text-xs text-gray-600">
                      {getActivityLabel(activity.action)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(activity.timestamp).toLocaleTimeString('de-DE')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 text-xs py-3">Keine Aktivitäten</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}