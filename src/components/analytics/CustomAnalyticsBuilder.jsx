import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Settings, Download, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function CustomAnalyticsBuilder() {
  const [queries, setQueries] = useState([
    { id: 1, name: 'PDF Downloads', metric: 'downloads', filter: 'mime_type=pdf', frequency: 'daily', status: 'active' },
    { id: 2, name: 'Top Contributors', metric: 'created_by', filter: 'status=completed', frequency: 'weekly', status: 'active' },
    { id: 3, name: 'Security Alerts', metric: 'access_denied', filter: 'severity=high', frequency: 'realtime', status: 'inactive' }
  ]);

  const handleCreateQuery = () => {
    toast.success('Query-Builder öffnet...');
  };

  const handleExportData = (id) => {
    toast.success('Daten werden exportiert...');
  };

  const handleToggleQuery = (id) => {
    setQueries(queries.map(q =>
      q.id === id ? { ...q, status: q.status === 'active' ? 'inactive' : 'active' } : q
    ));
  };

  const handleDeleteQuery = (id) => {
    setQueries(queries.filter(q => q.id !== id));
    toast.success('Query gelöscht');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Benutzerdefinierte Analysen
          </span>
          <Button onClick={handleCreateQuery} size="sm" className="gap-1 text-xs">
            <Plus className="w-3 h-3" />
            Neu
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {queries.map(query => (
            <div key={query.id} className="p-3 bg-gray-50 rounded text-xs border border-gray-200">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <p className="font-bold text-gray-900">{query.name}</p>
                  <p className="text-gray-600 text-xs mt-1">{query.filter}</p>
                </div>
                <Badge className={query.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                  {query.status}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-x-1 text-xs text-gray-600">
                  <span>Metrik: {query.metric}</span>
                  <span>•</span>
                  <span>{query.frequency}</span>
                </div>
                <div className="flex gap-1">
                  <Button
                    onClick={() => handleExportData(query.id)}
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0"
                  >
                    <Download className="w-3 h-3" />
                  </Button>
                  <Button
                    onClick={() => handleDeleteQuery(query.id)}
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0"
                  >
                    <Trash2 className="w-3 h-3 text-red-600" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}