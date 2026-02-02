import React, { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function LiveTaskUpdater({ onTaskUpdate, currentUserId }) {
  useEffect(() => {
    // Subscribe to task updates
    const unsubscribe = base44.entities.Task.subscribe((event) => {
      if (event.type === 'create') {
        // Show notification for new tasks assigned to user
        if (event.data.assigned_to === currentUserId) {
          toast.info(`Neue Task: ${event.data.title}`, {
            icon: <Clock className="w-4 h-4" />
          });
        }
      } else if (event.type === 'update') {
        // Show notification for status changes
        const oldStatus = event.data.status;
        const newStatus = event.data.status;

        if (oldStatus !== newStatus) {
          if (newStatus === 'completed') {
            toast.success(`Task abgeschlossen: ${event.data.title}`, {
              icon: <CheckCircle2 className="w-4 h-4" />
            });
          } else if (newStatus === 'in_progress') {
            toast.info(`Task in Bearbeitung: ${event.data.title}`, {
              icon: <Clock className="w-4 h-4" />
            });
          }
        }
      } else if (event.type === 'delete') {
        toast.info(`Task gelöscht: ${event.data.title}`);
      }

      onTaskUpdate?.(event);
    });

    return unsubscribe;
  }, [currentUserId, onTaskUpdate]);

  return null;
}