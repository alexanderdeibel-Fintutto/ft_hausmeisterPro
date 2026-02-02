import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Clock } from 'lucide-react';

export default function TaskTimeDisplay({ taskId }) {
  const [totalTime, setTotalTime] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTotalTime();
  }, [taskId]);

  async function loadTotalTime() {
    try {
      const response = await base44.functions.invoke('getTaskTotalTime', {
        taskId
      });
      setTotalTime(response.data);
    } catch (error) {
      console.error('Error loading total time:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return null;

  if (!totalTime || totalTime.total_minutes === 0) {
    return (
      <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
        <Clock className="w-4 h-4" />
        Keine Zeit erfasst
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
      <Clock className="w-4 h-4" />
      {totalTime.formatted}
    </div>
  );
}