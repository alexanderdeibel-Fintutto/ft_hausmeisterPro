import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Download, RotateCcw, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';

export default function DocumentVersions({ documentId }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadVersions();
  }, [documentId]);

  const loadVersions = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('document_versions')
        .select('*')
        .eq('document_id', documentId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVersions(data || []);
    } catch (error) {
      console.error('Error loading versions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRevert = async (versionId) => {
    try {
      const version = versions.find(v => v.id === versionId);
      const { error } = await supabase
        .from('documents')
        .update({
          file_url: version.file_url,
          file_name: version.file_name
        })
        .eq('id', documentId);

      if (error) throw error;
      toast.success('Version wiederhergestellt');
      loadVersions();
    } catch (error) {
      console.error('Revert error:', error);
      toast.error('Fehler beim Wiederherstellen');
    }
  };

  if (loading) {
    return <div className="text-sm text-gray-500">Wird geladen...</div>;
  }

  if (versions.length === 0) {
    return <p className="text-sm text-gray-500">Keine Versionen</p>;
  }

  return (
    <div className="space-y-2">
      {versions.map((version, idx) => (
        <Card key={version.id} className="p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-3 h-3 text-gray-500" />
                <span className="text-xs font-semibold text-gray-900">
                  Version {versions.length - idx}
                </span>
                {idx === 0 && <Badge className="text-xs">Aktuell</Badge>}
              </div>
              <p className="text-xs text-gray-600">
                {format(new Date(version.created_at), 'd. MMM HH:mm', { locale: de })} • {(version.file_size / 1024).toFixed(1)} KB
              </p>
            </div>

            <div className="flex gap-1">
              <Button
                onClick={() => window.open(version.file_url, '_blank')}
                variant="outline"
                size="sm"
                className="h-8"
              >
                <Download className="w-3 h-3" />
              </Button>
              {idx > 0 && (
                <Button
                  onClick={() => handleRevert(version.id)}
                  variant="outline"
                  size="sm"
                  className="h-8"
                >
                  <RotateCcw className="w-3 h-3" />
                </Button>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}