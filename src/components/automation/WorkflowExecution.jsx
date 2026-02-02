import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, Clock } from 'lucide-react';

export default function WorkflowExecution() {
  const [executions, setExecutions] = useState([]);
  const [stats, setStats] = useState({ total: 0, success: 0, failed: 0 });

  useEffect(() => {
    const fetchExecutions = async () => {
      try {
        const data = await base44.entities.AuditLog.filter(
          { action: 'workflow_execution' },
          '-created_date',
          50
        );

        setExecutions(data);

        const stats = {
          total: data.length,
          success: data.filter(d => d.context?.success).length,
          failed: data.filter(d => !d.context?.success).length
        };
        setStats(stats);
      } catch (error) {
        console.error('Failed to fetch executions:', error);
      }
    };

    fetchExecutions();
    const interval = setInterval(fetchExecutions, 10000);
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (success) => {
    return success ? (
      <CheckCircle className="w-5 h-5 text-green-600" />
    ) : (
      <AlertCircle className="w-5 h-5 text-red-600" />
    );
  };

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Gesamt', value: stats.total, color: 'blue' },
          { label: 'Erfolgreich', value: stats.success, color: 'green' },
          { label: 'Fehler', value: stats.failed, color: 'red' }
        ].map(stat => (
          <Card key={stat.label}>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className={`text-3xl font-bold text-${stat.color}-600`}>
                  {stat.value}
                </p>
                <p className="text-xs text-gray-600 mt-1">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Execution Log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ausführungsprotokoll</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {executions.map((exec, idx) => (
              <div key={idx} className="p-3 border rounded-lg flex items-start gap-3">
                {getStatusIcon(exec.context?.success)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">
                    {exec.context?.workflow_name}
                  </p>
                  <p className="text-xs text-gray-600">
                    {exec.context?.action_type} • {exec.context?.duration}ms
                  </p>
                </div>
                <Badge variant="outline" className="text-xs flex-shrink-0">
                  {new Date(exec.created_date).toLocaleTimeString('de-DE')}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}