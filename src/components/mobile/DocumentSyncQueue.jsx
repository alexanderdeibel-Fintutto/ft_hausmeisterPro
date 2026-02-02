import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, AlertCircle, Trash2, Loader } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentSyncQueue() {
  const [queue, setQueue] = useState([
    { id: 1, action: 'update', document: 'Contract.pdf', timestamp: '5 min ago', status: 'pending' },
    { id: 2, action: 'create', document: 'Invoice.docx', timestamp: '10 min ago', status: 'pending' },
    { id: 3, action: 'share', document: 'Report.xlsx', timestamp: '15 min ago', status: 'failed', error: 'Network error' },
    { id: 4, action: 'delete', document: 'Draft.pdf', timestamp: '20 min ago', status: 'synced' }
  ]);

  const handleRetry = (id) => {
    setQueue(queue.map(q =>
      q.id === id ? { ...q, status: 'pending' } : q
    ));
    toast.success('Wiederholung gestartet');
  };

  const handleClear = (id) => {
    setQueue(queue.filter(q => q.id !== id));
    toast.success('Aus Warteschlange entfernt');
  };

  const pending = queue.filter(q => q.status === 'pending').length;
  const failed = queue.filter(q => q.status === 'failed').length;

  const getActionColor = (action) => {
    if (action === 'create') return 'bg-green-100 text-green-800';
    if (action === 'update') return 'bg-blue-100 text-blue-800';
    if (action === 'delete') return 'bg-red-100 text-red-800';
    return 'bg-purple-100 text-purple-800';
  };

  const getStatusIcon = (status) => {
    if (status === 'pending') return <Clock className="w-3 h-3" />;
    if (status === 'synced') return <CheckCircle className="w-3 h-3 text-green-600" />;
    return <AlertCircle className="w-3 h-3 text-red-600" />;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span>Sync Warteschlange</span>
          <div className="flex gap-1">
            {pending > 0 && <Badge className="bg-yellow-100 text-yellow-800 text-xs">{pending} ausstehend</Badge>}
            {failed > 0 && <Badge className="bg-red-100 text-red-800 text-xs">{failed} fehler</Badge>}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {queue.map(item => (
            <div key={item.id} className="p-2 bg-gray-50 rounded text-xs border-l-2 border-gray-300">
              <div className="flex items-start justify-between mb-1">
                <div className="flex items-center gap-2 flex-1">
                  {getStatusIcon(item.status)}
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.document}</p>
                    <Badge className={`text-xs mt-1 ${getActionColor(item.action)}`}>
                      {item.action}
                    </Badge>
                  </div>
                </div>
              </div>
              <p className="text-gray-500 text-xs ml-5 mb-1">{item.timestamp}</p>
              
              {item.status === 'failed' && (
                <>
                  <p className="text-red-600 text-xs ml-5 mb-1">{item.error}</p>
                  <div className="flex gap-1 ml-5">
                    <Button
                      onClick={() => handleRetry(item.id)}
                      size="sm"
                      className="h-6 px-2 text-xs"
                    >
                      Wiederholen
                    </Button>
                    <Button
                      onClick={() => handleClear(item.id)}
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}