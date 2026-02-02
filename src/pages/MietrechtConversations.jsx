import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Download, Trash2, Heart, Search, Archive, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function MietrechtConversations() {
  const [conversations, setConversations] = useState([]);
  const [filteredConversations, setFilteredConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [allTags, setAllTags] = useState([]);
  const [selectedConversations, setSelectedConversations] = useState(new Set());

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    filterConversations();
  }, [conversations, searchQuery, selectedTag, showFavoritesOnly]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const user = await base44.auth.me();
      const convs = await base44.entities.MietrechtConversation.filter({
        user_id: user.id,
        is_archived: false
      }, '-created_date', 100);

      setConversations(convs);

      // Extrahiere alle Tags
      const tags = new Set();
      convs.forEach(conv => {
        if (conv.tags) {
          conv.tags.forEach(tag => tags.add(tag));
        }
      });
      setAllTags(Array.from(tags).sort());
    } catch (err) {
      console.error('Error loading conversations:', err);
      toast.error('Fehler beim Laden der Konversationen');
    } finally {
      setLoading(false);
    }
  };

  const filterConversations = () => {
    let filtered = conversations;

    // Favoriten Filter
    if (showFavoritesOnly) {
      filtered = filtered.filter(c => c.is_favorite);
    }

    // Tag Filter
    if (selectedTag) {
      filtered = filtered.filter(c => c.tags && c.tags.includes(selectedTag));
    }

    // Suchtext
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(c =>
        c.title.toLowerCase().includes(query) ||
        c.messages.some(m => m.content.toLowerCase().includes(query))
      );
    }

    setFilteredConversations(filtered);
  };

  const handleExportPDF = async (conversationId) => {
    try {
      await base44.functions.invoke('exportMietrechtConversation', {
        conversation_id: conversationId
      });
      toast.success('PDF exportiert');
    } catch (err) {
      console.error('Error:', err);
      toast.error('Fehler beim Export');
    }
  };

  const handleToggleFavorite = async (conversationId, currentFavorite) => {
    try {
      await base44.entities.MietrechtConversation.update(conversationId, {
        is_favorite: !currentFavorite
      });
      setConversations(conversations.map(c =>
        c.id === conversationId ? { ...c, is_favorite: !currentFavorite } : c
      ));
      toast.success(currentFavorite ? 'Aus Favoriten entfernt' : 'Zu Favoriten hinzugefügt');
    } catch (err) {
      toast.error('Fehler beim Update');
    }
  };

  const handleDelete = async (conversationId) => {
    if (!window.confirm('Konversation wirklich löschen?')) return;

    try {
      await base44.entities.MietrechtConversation.delete(conversationId);
      setConversations(conversations.filter(c => c.id !== conversationId));
      toast.success('Konversation gelöscht');
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  const handleArchive = async (conversationId) => {
    try {
      await base44.entities.MietrechtConversation.update(conversationId, {
        is_archived: true
      });
      setConversations(conversations.filter(c => c.id !== conversationId));
      toast.success('Konversation archiviert');
    } catch (err) {
      toast.error('Fehler beim Archivieren');
    }
  };

  const handleAddTag = async (conversationId, newTag) => {
    if (!newTag.trim()) return;

    try {
      const conv = conversations.find(c => c.id === conversationId);
      const tags = conv.tags || [];
      if (!tags.includes(newTag)) {
        tags.push(newTag);
        await base44.entities.MietrechtConversation.update(conversationId, {
          tags: tags
        });
        setConversations(conversations.map(c =>
          c.id === conversationId ? { ...c, tags } : c
        ));
        toast.success('Tag hinzugefügt');
      }
    } catch (err) {
      toast.error('Fehler beim Hinzufügen des Tags');
    }
  };

  const handleToggleSelect = (id) => {
    const newSelected = new Set(selectedConversations);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedConversations(newSelected);
  };

  const handleBulkArchive = async () => {
    if (selectedConversations.size === 0) return;
    try {
      for (const id of selectedConversations) {
        await base44.entities.MietrechtConversation.update(id, { is_archived: true });
      }
      loadConversations();
      setSelectedConversations(new Set());
      toast.success(`${selectedConversations.size} Konversationen archiviert`);
    } catch (err) {
      toast.error('Fehler beim Archivieren');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedConversations.size === 0 || !window.confirm('Wirklich löschen?')) return;
    try {
      for (const id of selectedConversations) {
        await base44.entities.MietrechtConversation.delete(id);
      }
      loadConversations();
      setSelectedConversations(new Set());
      toast.success(`${selectedConversations.size} Konversationen gelöscht`);
    } catch (err) {
      toast.error('Fehler beim Löschen');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3 mb-2">
              <MessageCircle className="w-8 h-8 text-indigo-600" />
              Mietrecht Konversationen
            </h1>
            <p className="text-gray-600">Verwalte deine Fragen und Antworten zum deutschen Mietrecht</p>
          </div>
          <div className="flex gap-2">
            <Link to={createPageUrl('MietrechtFavorites')}>
              <Button variant="outline" size="sm">
                <Heart className="w-4 h-4 mr-2" />
                Favoriten
              </Button>
            </Link>
            <Link to={createPageUrl('MietrechtArchive')}>
              <Button variant="outline" size="sm">
                <Archive className="w-4 h-4 mr-2" />
                Archiv
              </Button>
            </Link>
            <Link to={createPageUrl('MietrechtAnalytics')}>
              <Button variant="outline" size="sm">
                <LinkIcon className="w-4 h-4 mr-2" />
                Analytics
              </Button>
            </Link>
          </div>
        </div>

        {/* Filter & Search */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          {/* Suchleiste */}
          <div className="flex gap-2 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Konversationen durchsuchen..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant={showFavoritesOnly ? 'default' : 'outline'}
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
            >
              <Heart className="w-4 h-4 mr-2" />
              Favoriten
            </Button>
          </div>

          {/* Tags */}
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => (
                <Badge
                  key={tag}
                  variant={selectedTag === tag ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Bulk Actions */}
        {selectedConversations.size > 0 && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
            <span className="text-sm font-medium text-blue-900">
              {selectedConversations.size} Konversation{selectedConversations.size !== 1 ? 'en' : ''} ausgewählt
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleBulkArchive}>
                Archivieren
              </Button>
              <Button size="sm" variant="destructive" onClick={handleBulkDelete}>
                Löschen
              </Button>
            </div>
          </div>
        )}

        {/* Konversationen Liste */}
        {filteredConversations.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Keine Konversationen gefunden</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredConversations.map(conv => (
              <Card key={conv.id} className={`hover:shadow-lg transition-shadow ${selectedConversations.has(conv.id) ? 'bg-indigo-50 border-indigo-300' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <input
                      type="checkbox"
                      checked={selectedConversations.has(conv.id)}
                      onChange={() => handleToggleSelect(conv.id)}
                      className="w-4 h-4 cursor-pointer mt-1 mr-3"
                    />
                    <div className="flex-1">
                      <Link to={createPageUrl(`MietrechtConversationDetail?id=${conv.id}`)} className="hover:underline">
                        <CardTitle className="text-lg text-indigo-600">{conv.title}</CardTitle>
                      </Link>
                      <p className="text-sm text-gray-500 mt-1">
                        {format(new Date(conv.created_date), 'PPpp', { locale: de })}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleToggleFavorite(conv.id, conv.is_favorite)}
                      className={conv.is_favorite ? 'text-red-500' : 'text-gray-400'}
                    >
                      <Heart className="w-5 h-5" fill={conv.is_favorite ? 'currentColor' : 'none'} />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent>
                  {/* Tags */}
                  {conv.tags && conv.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {conv.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Preview der letzten Nachricht */}
                  <div className="bg-gray-50 rounded p-3 mb-4 max-h-20 overflow-hidden">
                    <p className="text-sm text-gray-600">
                      <strong>Letzte Frage:</strong> {conv.messages?.[conv.messages.length - 2]?.content?.substring(0, 150)}...
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleExportPDF(conv.id)}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleArchive(conv.id)}
                    >
                      <Archive className="w-4 h-4 mr-2" />
                      Archivieren
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(conv.id)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Löschen
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="mt-8 text-center text-sm text-gray-500">
          {filteredConversations.length} von {conversations.length} Konversationen angezeigt
        </div>
      </div>
    </div>
  );
}