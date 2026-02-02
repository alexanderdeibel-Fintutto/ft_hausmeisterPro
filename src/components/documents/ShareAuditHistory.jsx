import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Eye, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';

export default function ShareAuditHistory({ documentId, open, onOpenChange }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open && documentId) loadHistory();
  }, [open, documentId]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const logs = await base44.asServiceRole.entities.AuditLog.filter({
        entity_id: documentId,
        action: 'share'
      }, '-created_date', 50);

      setHistory(logs);
    } catch (error) {
      console.error('Load history error:', error);
      toast.error('Fehler beim Laden der Historie');
    } finally {
      setLoading(false);
    }
  };

  const getActionColor = (status) => {
    if (status === 'revoked') return 'bg-red-100 text-red-800';
    if (status === 'expired') return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Freigabe-Historie
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Lädt...</div>
        ) : history.length === 0 ? (
          <div className="text-center py-8 text-gray-500">Keine Historie vorhanden</div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {history.map((log, idx) => (
              <div key={idx} className="p-3 border border-gray-200 rounded-lg">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="font-medium text-gray-900">{log.user_email}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(log.created_date).toLocaleString('de-DE')}
                    </p>
                  </div>
                  <Badge className={getActionColor(log.new_values?.status)}>
                    {log.new_values?.status === 'revoked' ? 'Widerrufen' :
                     log.new_values?.status === 'expired' ? 'Abgelaufen' : 'Geteilt'}
                  </Badge>
                </div>

                {log.new_values?.shared_with_email && (
                  <p className="text-sm text-gray-600">
                    Mit <span className="font-medium">{log.new_values.shared_with_email}</span> geteilt
                  </p>
                )}

                {log.new_values?.access_level && (
                  <p className="text-xs text-gray-500 mt-1">
                    Zugriff: <span className="font-medium">{log.new_values.access_level}</span>
                  </p>
                )}

                {log.ip_address && (
                  <p className="text-xs text-gray-400 mt-1">IP: {log.ip_address}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}