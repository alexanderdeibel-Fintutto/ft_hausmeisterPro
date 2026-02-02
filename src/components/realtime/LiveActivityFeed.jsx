import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Activity, CheckCircle2, MessageSquare, UserPlus, AlertCircle } from 'lucide-react';

export default function LiveActivityFeed({ buildingId, maxItems = 10 }) {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    // Subscribe to relevant entities for activity feed
    const unsubscribeTask = base44.entities.Task.subscribe((event) => {
      addActivity({
        type: 'task',
        action: event.type,
        title: event.data?.title,
        timestamp: new Date(),
        icon: 'task'
      });
    });

    const unsubscribeTeamMessage = base44.entities.TeamMessage.subscribe((event) => {
      if (event.type === 'create') {
        addActivity({
          type: 'message',
          action: 'created',
          title: event.data?.message?.substring(0, 50),
          sender: event.data?.sender_name,
          timestamp: new Date(),
          icon: 'message'
        });
      }
    });

    const unsubscribeTimeEntry = base44.entities.TimeEntry.subscribe((event) => {
      if (event.type === 'create' && event.data?.building_id === buildingId) {
        addActivity({
          type: 'time_entry',
          action: 'created',
          title: `Zeiteintrag erfasst (${event.data?.duration_minutes} min)`,
          user: event.data?.user_id,
          timestamp: new Date(),
          icon: 'time'
        });
      }
    });

    return () => {
      unsubscribeTask();
      unsubscribeTeamMessage();
      unsubscribeTimeEntry();
    };
  }, [buildingId]);

  const addActivity = (activity) => {
    setActivities(prev => [activity, ...prev].slice(0, maxItems));
  };

  const getIcon = (iconType) => {
    switch (iconType) {
      case 'task':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'message':
        return <MessageSquare className="w-4 h-4" />;
      case 'time':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  return (
    <Card className="p-4">
      <h3 className="font-semibold mb-4 flex items-center gap-2">
        <Activity className="w-5 h-5" />
        Live Activity
      </h3>
      <div className="space-y-3">
        {activities.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">
            Noch keine Aktivitäten
          </p>
        ) : (
          activities.map((activity, idx) => (
            <div key={idx} className="flex items-start gap-3 text-sm border-b pb-2 last:border-b-0">
              <div className="text-gray-400 mt-0.5">
                {getIcon(activity.icon)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 truncate">{activity.title}</p>
                {activity.sender && (
                  <p className="text-xs text-gray-500">von {activity.sender}</p>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  {formatTime(activity.timestamp)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

function formatTime(date) {
  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);

  if (minutes < 1) return 'gerade eben';
  if (minutes < 60) return `vor ${minutes}m`;
  if (hours < 24) return `vor ${hours}h`;
  return date.toLocaleDateString('de-DE');
}