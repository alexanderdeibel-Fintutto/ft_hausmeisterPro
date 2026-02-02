import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Download, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

export default function AdvancedReportBuilder() {
  const [reports, setReports] = useState([
    { id: 1, name: 'Monthly Compliance', template: 'compliance', schedule: 'monthly', lastGen: '3 days ago' },
    { id: 2, name: 'Weekly Activity', template: 'activity', schedule: 'weekly', lastGen: '1 day ago' },
    { id: 3, name: 'Document Analytics', template: 'analytics', schedule: 'daily', lastGen: '2 hours ago' }
  ]);

  const handleExport = (id) => {
    toast.success('Report exportiert');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Reports ({reports.length})
          </span>
          <Button size="sm" className="gap-1 text-xs">
            <Plus className="w-3 h-3" />
            Neu
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 max-h-48 overflow-y-auto">
        {reports.map(report => (
          <div key={report.id} className="p-2 bg-gray-50 rounded border text-xs">
            <div className="flex items-center justify-between mb-1">
              <p className="font-medium text-gray-900">{report.name}</p>
              <Badge variant="outline">{report.schedule}</Badge>
            </div>
            <p className="text-gray-600 text-xs mb-1">Template: {report.template}</p>
            <p className="text-gray-500 text-xs mb-1">Zuletzt: {report.lastGen}</p>
            <Button onClick={() => handleExport(report.id)} size="sm" variant="outline" className="w-full h-6 text-xs gap-1">
              <Download className="w-3 h-3" />
              Exportieren
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}