import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Archive, ArrowLeft, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function MietrechtArchive() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadArchivedConversations();
  }, []);

  const loadArchivedConversations = async () => {
    try {
      const user = await base44.auth.me();
      const convs = await base44.entities.MietrechtConversation.filter({
        user_id: user.id,
        is_archived: true
      }, '-created_date', 100);
      setConversations(convs);
    } catch (err) {
      toast.error('Fehler beim Laden archivierter Konversationen');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (id) => {
    try {
      await base44.entities.MietrechtConversation.update(id, { is_archived: false });
      setConversations(conversations.filter(c => c.id !== id));
      toast.success('Konversation wiederhergestellt');
    } catch (err) {
      toast.error('Fehler beim Wiederherstellen');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.')) return;
    try {
      await base44.entities.MietrechtConversation.delete(id);
      setConversations(conversations.filter(c => c.id !== id));
      toast.success('Konversation gelöscht');
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  const filteredConversations = conversations.filter(c =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <a href={createPageUrl('MietrechtConversations')} className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Zurück zu Konversationen
          </a>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Archive className="w-8 h-8 text-gray-600" />
            Archiv
          </h1>
        </div>

        {/* Suchfeld */}
        <div className="mb-6">
          <Input
            placeholder="Archivierte Konversationen durchsuchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Konversationen Liste */}
        {filteredConversations.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Archive className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Keine archivierten Konversationen</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredConversations.map(conv => (
              <Card key={conv.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{conv.title}</h3>
                    <p className="text-sm text-gray-500">
                      {conv.messages?.length || 0} Nachrichten • {format(new Date(conv.created_date), 'PPp', { locale: de })}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRestore(conv.id)}
                      title="Wiederherstellen"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(conv.id)}
                      title="Löschen"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}