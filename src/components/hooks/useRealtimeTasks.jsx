import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

export default function useRealtimeTasks(filters = {}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load initial tasks
    loadTasks();

    // Subscribe to all task changes
    const unsubscribe = base44.entities.Task.subscribe((event) => {
      setTasks(prev => {
        if (event.type === 'create') {
          return [...prev, event.data];
        } else if (event.type === 'update') {
          return prev.map(t => t.id === event.id ? event.data : t);
        } else if (event.type === 'delete') {
          return prev.filter(t => t.id !== event.id);
        }
        return prev;
      });
    });

    return unsubscribe;
  }, []);

  const loadTasks = async () => {
    try {
      const allTasks = await base44.entities.Task.list();
      // Apply filters if provided
      const filtered = Object.keys(filters).length > 0
        ? allTasks.filter(task =>
            Object.entries(filters).every(([key, value]) => task[key] === value)
          )
        : allTasks;
      setTasks(filtered);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  return { tasks, loading };
}