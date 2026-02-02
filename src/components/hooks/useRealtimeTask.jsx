import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

export default function useRealtimeTask(taskId) {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!taskId) return;

    // Load initial task data
    loadTask();

    // Subscribe to task updates
    const unsubscribe = base44.entities.Task.subscribe((event) => {
      if (event.id === taskId) {
        if (event.type === 'delete') {
          setTask(null);
        } else {
          setTask(event.data);
        }
      }
    });

    return unsubscribe;
  }, [taskId]);

  const loadTask = async () => {
    try {
      const tasks = await base44.entities.Task.list();
      const found = tasks.find(t => t.id === taskId);
      setTask(found);
    } catch (error) {
      console.error('Error loading task:', error);
    } finally {
      setLoading(false);
    }
  };

  return { task, loading };
}