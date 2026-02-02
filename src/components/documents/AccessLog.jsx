import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Eye, Download, Share2, Lock, Unlock } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Card } from '@/components/ui/card';

const actionIcons = {
  viewed: Eye,
  downloaded: Download,
  shared: Share2,
  archived: Lock,
  restored: Unlock
};

export default function AccessLog({ documentId }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadLogs();
  }, [documentId]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('document_access_logs')
        .select('*')
        .eq('document_id', documentId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setLogs(data || []);
    } catch (error) {
      console.error('Error loading logs:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-xs text-gray-500">Wird geladen...</div>;
  }

  if (logs.length === 0) {
    return <p className="text-xs text-gray-500">Keine Zugriffe</p>;
  }

  return (
    <div className="space-y-2 max-h-48 overflow-y-auto">
      {logs.map(log => {
        const IconComponent = actionIcons[log.action] || Eye;
        return (
          <Card key={log.id} className="p-2 flex items-center gap-2">
            <IconComponent className="w-3 h-3 text-gray-500 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-900">{log.user_email}</p>
              <p className="text-xs text-gray-600">
                {log.action === 'viewed' && 'hat Dokument angesehen'}
                {log.action === 'downloaded' && 'hat Dokument heruntergeladen'}
                {log.action === 'shared' && 'hat Dokument geteilt'}
                {log.action === 'archived' && 'hat Dokument archiviert'}
                {log.action === 'restored' && 'hat Dokument wiederhergestellt'}
              </p>
            </div>
            <p className="text-xs text-gray-400 flex-shrink-0">
              {format(new Date(log.created_at), 'd.MMM HH:mm', { locale: de })}
            </p>
          </Card>
        );
      })}
    </div>
  );
}