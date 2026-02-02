import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Upload, File, Star, Trash2, Search, Download } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '@/components/AuthGuard';

const categoryLabels = {
  kaution: 'Kaution',
  nebenkostenabrechnung: 'Nebenkosten',
  kuendigung: 'Kündigung',
  reparatur: 'Reparatur',
  sonstiges: 'Sonstiges'
};

export default function DocumentManager() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const user = await base44.auth.me();
      const docs = await base44.entities.Document.filter(
        { user_id: user.id },
        '-upload_date',
        100
      );
      setDocuments(docs || []);
    } catch (err) {
      toast.error('Fehler beim Laden der Dokumente');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const response = await base44.integrations.Core.UploadFile({ file });
      
      const user = await base44.auth.me();
      const doc = await base44.entities.Document.create({
        user_id: user.id,
        title: file.name,
        file_url: response.file_url,
        file_type: file.name.split('.').pop(),
        category: 'sonstiges',
        upload_date: new Date().toISOString(),
        file_size: file.size
      });

      setDocuments(prev => [doc, ...prev]);
      toast.success('Dokument hochgeladen');
    } catch (err) {
      toast.error('Fehler beim Upload');
    } finally {
      setUploading(false);
    }
  };

  const toggleFavorite = async (doc) => {
    try {
      await base44.entities.Document.update(doc.id, {
        is_favorite: !doc.is_favorite
      });
      setDocuments(prev =>
        prev.map(d => d.id === doc.id ? { ...d, is_favorite: !d.is_favorite } : d)
      );
    } catch (err) {
      toast.error('Fehler beim Aktualisieren');
    }
  };

  const deleteDocument = async (id) => {
    if (confirm('Dokument wirklich löschen?')) {
      try {
        await base44.entities.Document.delete(id);
        setDocuments(prev => prev.filter(d => d.id !== id));
        toast.success('Dokument gelöscht');
      } catch (err) {
        toast.error('Fehler beim Löschen');
      }
    }
  };

  const filteredDocs = documents.filter(d => {
    const matchSearch = d.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = selectedCategory === 'all' || d.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  if (loading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Dokument-Verwaltung</h1>
          </div>

          {/* Upload */}
          <div className="mb-6">
            <label className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <div className="text-center">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <span className="text-sm font-medium text-gray-700">
                  {uploading ? 'Wird hochgeladen...' : 'Dokumente hier hochladen'}
                </span>
              </div>
              <input
                type="file"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              />
            </label>
          </div>

          {/* Search & Filter */}
          <div className="mb-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Dokumente durchsuchen..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-gray-200 hover:bg-gray-50'
                }`}
              >
                Alle
              </button>
              {Object.entries(categoryLabels).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setSelectedCategory(key)}
                  className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                    selectedCategory === key
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Documents Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredDocs.map(doc => (
              <Card key={doc.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3 mb-3">
                    <File className="w-8 h-8 text-indigo-600 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">{doc.title}</h3>
                      <p className="text-xs text-gray-500">
                        {categoryLabels[doc.category] || doc.category}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-gray-400 mb-3">
                    {new Date(doc.upload_date).toLocaleDateString('de-DE')}
                  </p>

                  <div className="flex gap-2">
                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1"
                    >
                      <Button size="sm" variant="outline" className="w-full">
                        <Download className="w-4 h-4 mr-1" />
                        Öffnen
                      </Button>
                    </a>
                    <button
                      onClick={() => toggleFavorite(doc)}
                      className="p-2 text-gray-400 hover:text-yellow-500 transition-colors"
                    >
                      <Star className={`w-4 h-4 ${doc.is_favorite ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                    </button>
                    <button
                      onClick={() => deleteDocument(doc.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredDocs.length === 0 && (
            <Card className="text-center p-12">
              <p className="text-gray-500">Keine Dokumente gefunden</p>
            </Card>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}