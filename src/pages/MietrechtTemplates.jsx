import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Plus, Star, Trash2, Copy, Loader } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';

const templateCategories = [
  { id: 'kaution', label: 'Kaution' },
  { id: 'nebenkostenabrechnung', label: 'Nebenkosten' },
  { id: 'kuendigung', label: 'Kündigung' },
  { id: 'reparatur', label: 'Reparatur' },
  { id: 'sonstiges', label: 'Sonstiges' }
];

export default function MietrechtTemplates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadTemplates();
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const loadTemplates = async () => {
    try {
      const templates = await base44.entities.MietrechtTemplate.filter({}, '-created_date', 50);
      setTemplates(templates || []);
    } catch (err) {
      toast.error('Fehler beim Laden der Vorlagen');
    } finally {
      setLoading(false);
    }
  };

  const filteredTemplates = templates.filter(t => {
    const matchCategory = selectedCategory === 'all' || t.category === selectedCategory;
    const matchSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       t.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const toggleFavorite = async (template) => {
    try {
      await base44.entities.MietrechtTemplate.update(template.id, {
        is_favorite: !template.is_favorite
      });
      setTemplates(prev =>
        prev.map(t => t.id === template.id ? { ...t, is_favorite: !t.is_favorite } : t)
      );
      toast.success(template.is_favorite ? 'Aus Favoriten entfernt' : 'Zu Favoriten hinzugefügt');
    } catch (err) {
      toast.error('Fehler beim Aktualisieren');
    }
  };

  const deleteTemplate = async (id) => {
    if (confirm('Wirklich löschen?')) {
      try {
        await base44.entities.MietrechtTemplate.delete(id);
        setTemplates(prev => prev.filter(t => t.id !== id));
        toast.success('Vorlage gelöscht');
      } catch (err) {
        toast.error('Fehler beim Löschen');
      }
    }
  };

  const copyToClipboard = (content) => {
    navigator.clipboard.writeText(content);
    toast.success('In Zwischenablage kopiert');
  };

  if (loading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <Loader className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Vorlagen-Bibliothek</h1>
            <Button className="bg-indigo-600 hover:bg-indigo-700">
              <Plus className="w-4 h-4 mr-2" />
              Neue Vorlage
            </Button>
          </div>

          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Vorlagen durchsuchen..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              Alle
            </button>
            {templateCategories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Templates Grid */}
          {filteredTemplates.length === 0 ? (
            <Card className="text-center p-12">
              <p className="text-gray-500">Keine Vorlagen gefunden</p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredTemplates.map(template => (
                <Card key={template.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <CardTitle className="text-base">{template.title}</CardTitle>
                        <span className="text-xs text-gray-500 inline-block mt-2 px-2 py-1 bg-gray-100 rounded">
                          {templateCategories.find(c => c.id === template.category)?.label}
                        </span>
                      </div>
                      <button
                        onClick={() => toggleFavorite(template)}
                        className="text-gray-400 hover:text-yellow-500 transition-colors"
                      >
                        <Star className={`w-5 h-5 ${template.is_favorite ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                      </button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-700 line-clamp-3 mb-4">
                      {template.content}
                    </p>
                    <div className="flex gap-2 text-xs text-gray-500 mb-4">
                      <span>📊 {template.usage_count || 0}x verwendet</span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => copyToClipboard(template.content)}
                      >
                        <Copy className="w-4 h-4 mr-1" />
                        Kopieren
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteTemplate(template.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}