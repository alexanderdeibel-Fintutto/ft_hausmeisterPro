import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle } from 'lucide-react';

export default function AutomationTriggers() {
  const [triggers, setTriggers] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetchTriggerLogs = async () => {
      try {
        const entries = await base44.entities.AuditLog.filter(
          { action: 'workflow_trigger' },
          '-created_date',
          20
        );
        setLogs(entries);
      } catch (error) {
        console.error('Failed to fetch trigger logs:', error);
      }
    };

    fetchTriggerLogs();
    const interval = setInterval(fetchTriggerLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Trigger-Aktivität</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {logs.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">
              Keine Trigger-Aktivität
            </p>
          ) : (
            logs.map((log, idx) => (
              <div key={idx} className="p-3 border rounded-lg flex items-start gap-3">
                {log.context?.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">
                    {log.context?.trigger_type || 'Unknown Trigger'}
                  </p>
                  <p className="text-xs text-gray-600 truncate">
                    {log.context?.description}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs flex-shrink-0">
                  {new Date(log.created_date).toLocaleTimeString('de-DE')}
                </Badge>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}