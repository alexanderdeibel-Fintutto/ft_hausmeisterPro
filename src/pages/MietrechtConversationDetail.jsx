import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Heart, Download, Share2, Edit2, Save, X, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import SimilarConversations from '@/components/mietrecht/SimilarConversations';
import ConversationNotes from '@/components/mietrecht/ConversationNotes';
import OfflineBanner from '@/components/mietrecht/OfflineBanner';
import { useMietrechtOfflineStorage } from '@/components/hooks/useMietrechtOfflineStorage';
import CalendarSync from '@/components/mietrecht/CalendarSync';
import ConversationSummary from '@/components/mietrecht/ConversationSummary';

export default function MietrechtConversationDetail() {
  const [searchParams] = useSearchParams();
  const conversationId = searchParams.get('id');
  const [conversation, setConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isOffline, saveConversationLocally, getLocalConversation } = useMietrechtOfflineStorage();
  const [editingTitle, setEditingTitle] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    loadConversation();
  }, [conversationId]);

  const loadConversation = async () => {
    try {
      if (!conversationId) return;
      const conv = await base44.entities.MietrechtConversation.get(conversationId);
      setConversation(conv);
      setNewTitle(conv.title);
      saveConversationLocally(conv);
    } catch (err) {
      const localConv = getLocalConversation(conversationId);
      if (localConv) {
        setConversation(localConv);
        setNewTitle(localConv.title);
        toast.info('Offline-Version wird angezeigt');
      } else {
        toast.error('Konversation konnte nicht geladen werden');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTitle = async () => {
    if (!newTitle.trim()) return;
    try {
      await base44.entities.MietrechtConversation.update(conversationId, {
        title: newTitle
      });
      setConversation({ ...conversation, title: newTitle });
      setEditingTitle(false);
      toast.success('Titel aktualisiert');
    } catch (err) {
      toast.error('Fehler beim Speichern');
    }
  };

  const handleAddTag = async () => {
    if (!newTag.trim()) return;
    try {
      const tags = conversation.tags || [];
      if (!tags.includes(newTag)) {
        tags.push(newTag);
        await base44.entities.MietrechtConversation.update(conversationId, { tags });
        setConversation({ ...conversation, tags });
        setNewTag('');
        toast.success('Tag hinzugefügt');
      }
    } catch (err) {
      toast.error('Fehler beim Hinzufügen des Tags');
    }
  };

  const handleRemoveTag = async (tagToRemove) => {
    try {
      const tags = conversation.tags.filter(t => t !== tagToRemove);
      await base44.entities.MietrechtConversation.update(conversationId, { tags });
      setConversation({ ...conversation, tags });
      toast.success('Tag entfernt');
    } catch (err) {
      toast.error('Fehler beim Entfernen des Tags');
    }
  };

  const handleExportPDF = async () => {
    try {
      await base44.functions.invoke('exportMietrechtConversation', {
        conversation_id: conversationId
      });
      toast.success('PDF exportiert');
    } catch (err) {
      toast.error('Fehler beim Export');
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await base44.functions.invoke('exportMietrechtCSV', {
        conversation_id: conversationId
      });
      downloadFile(response.data, `mietrecht_${conversationId}.csv`, 'text/csv');
      toast.success('CSV exportiert');
    } catch (err) {
      toast.error('Fehler beim CSV-Export');
    }
  };

  const handleExportWord = async () => {
    try {
      const response = await base44.functions.invoke('exportMietrechtWord', {
        conversation_id: conversationId
      });
      downloadFile(response.data, `mietrecht_${conversationId}.docx`, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      toast.success('Word exportiert');
    } catch (err) {
      toast.error('Fehler beim Word-Export');
    }
  };

  const downloadFile = (data, filename, mimeType) => {
    const blob = new Blob([data], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const handleShare = async () => {
    try {
      const shareUrl = `${window.location.origin}/MietrechtConversations?shared=${conversationId}`;
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Link kopiert!');
    } catch (err) {
      toast.error('Fehler beim Kopieren');
    }
  };

  const handleShareEmail = async () => {
    const email = prompt('E-Mail-Adresse des Empfängers:');
    if (!email) return;

    try {
      const res = await base44.functions.invoke('shareConversation', {
        conversation_id: conversationId,
        recipient_email: email
      });
      toast.success('Konversation per E-Mail geteilt!');
    } catch (err) {
      toast.error('Fehler beim Versand');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!conversation) {
    return <div className="p-6 text-center">Konversation nicht gefunden</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <OfflineBanner />
        {/* Header mit Zurück-Button */}
        <div className="mb-6">
          <a href={createPageUrl('MietrechtConversations')} className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Zurück zu Konversationen
          </a>

          {/* Titel */}
          <div className="flex items-center gap-3 mb-4">
            {editingTitle ? (
              <div className="flex gap-2 flex-1">
                <Input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="flex-1"
                />
                <Button size="sm" onClick={handleSaveTitle}>
                  <Save className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingTitle(false);
                    setNewTitle(conversation.title);
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <>
                <h1 className="text-3xl font-bold text-gray-900">{conversation.title}</h1>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditingTitle(true)}
                  title="Titel bearbeiten"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>

          {/* Meta Info */}
          <p className="text-sm text-gray-500">
            {format(new Date(conversation.created_date), 'PPpp', { locale: de })}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <div className="flex gap-2">
            <Button onClick={handleExportPDF} variant="outline" title="Als PDF exportieren">
              <Download className="w-4 h-4 mr-2" />
              PDF
            </Button>
            <Button onClick={handleExportCSV} variant="outline" title="Als CSV exportieren">
              <FileText className="w-4 h-4 mr-2" />
              CSV
            </Button>
            <Button onClick={handleExportWord} variant="outline" title="Als Word exportieren">
              <FileText className="w-4 h-4 mr-2" />
              Word
            </Button>
          </div>
          <Button onClick={handleShare} variant="outline">
            <Share2 className="w-4 h-4 mr-2" />
            Link kopieren
          </Button>
          <Button onClick={handleShareEmail} variant="outline">
            <Share2 className="w-4 h-4 mr-2" />
            Per E-Mail teilen
          </Button>
          <Button
            variant="outline"
            className={conversation.is_favorite ? 'text-red-600' : ''}
            onClick={() => {
              base44.entities.MietrechtConversation.update(conversationId, {
                is_favorite: !conversation.is_favorite
              });
              setConversation({ ...conversation, is_favorite: !conversation.is_favorite });
            }}
          >
            <Heart className="w-4 h-4 mr-2" fill={conversation.is_favorite ? 'currentColor' : 'none'} />
            {conversation.is_favorite ? 'Favorit' : 'Zu Favoriten'}
          </Button>
        </div>

        {/* Tags */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Tags</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-4">
              {conversation.tags?.map(tag => (
                <div
                  key={tag}
                  className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="text-indigo-600 hover:text-indigo-800"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Neues Tag..."
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddTag();
                  }
                }}
              />
              <Button onClick={handleAddTag} variant="outline">
                Hinzufügen
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Konversation */}
        <Card>
          <CardHeader>
            <CardTitle>Konversation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {conversation.messages?.map((msg, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-indigo-50 border border-indigo-200'
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <strong className="text-sm text-gray-600">
                    {msg.role === 'user' ? '👤 Sie' : '🤖 Assistent'}
                  </strong>
                  <span className="text-xs text-gray-500">
                    {format(new Date(msg.timestamp), 'Pp', { locale: de })}
                  </span>
                </div>
                <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Favorisierte Antworten */}
        {conversation.favorite_answers && conversation.favorite_answers.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>⭐ Markierte Antworten</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {conversation.favorite_answers.map((fav, idx) => (
                <div key={idx} className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-gray-800 text-sm whitespace-pre-wrap">{fav.content}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {format(new Date(fav.marked_at), 'Pp', { locale: de })}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Zusammenfassung */}
        <ConversationSummary conversationId={conversationId} />

        {/* Notizen */}
        <ConversationNotes conversationId={conversationId} />

        {/* Kalender-Sync */}
        <CalendarSync conversationId={conversationId} />

        {/* Ähnliche Konversationen */}
        <SimilarConversations conversationId={conversationId} />
      </div>
    </div>
  );
}