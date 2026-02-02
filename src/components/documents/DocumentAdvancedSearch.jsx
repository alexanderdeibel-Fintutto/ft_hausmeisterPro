import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, Clock, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentAdvancedSearch({ orgId }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({
    documentType: 'all',
    dateRange: 'all',
    status: 'all'
  });

  const handleSearch = async (query) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    try {
      // Full-text search across documents
      const documents = await base44.asServiceRole.entities.Document.filter(
        { org_id: orgId },
        '-created_date',
        100
      );

      // Filter by search query (title, description, tags)
      let filtered = documents.filter(doc =>
        doc.title?.toLowerCase().includes(query.toLowerCase()) ||
        doc.description?.toLowerCase().includes(query.toLowerCase()) ||
        doc.tags?.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
      );

      // Apply additional filters
      if (filters.documentType !== 'all') {
        filtered = filtered.filter(d => d.document_type === filters.documentType);
      }

      if (filters.status !== 'all') {
        filtered = filtered.filter(d => d.visibility === filters.status);
      }

      setResults(filtered);
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Fehler bei der Suche');
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    handleSearch(searchQuery);
  }, [filters]);

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Search className="w-4 h-4" />
            Erweiterte Dokumentsuche
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Dokumente durchsuchen..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
            className="text-sm"
          />

          {/* Filters */}
          <div className="grid grid-cols-3 gap-2">
            <Select value={filters.documentType} onValueChange={(v) => setFilters({ ...filters, documentType: v })}>
              <SelectTrigger className="text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Typen</SelectItem>
                <SelectItem value="contract">Verträge</SelectItem>
                <SelectItem value="invoice">Rechnungen</SelectItem>
                <SelectItem value="report">Berichte</SelectItem>
                <SelectItem value="photo">Fotos</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.dateRange} onValueChange={(v) => setFilters({ ...filters, dateRange: v })}>
              <SelectTrigger className="text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Zeiten</SelectItem>
                <SelectItem value="week">Diese Woche</SelectItem>
                <SelectItem value="month">Dieser Monat</SelectItem>
                <SelectItem value="year">Dieses Jahr</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.status} onValueChange={(v) => setFilters({ ...filters, status: v })}>
              <SelectTrigger className="text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Sichtbarkeiten</SelectItem>
                <SelectItem value="private">Privat</SelectItem>
                <SelectItem value="team">Team</SelectItem>
                <SelectItem value="public">Öffentlich</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={() => handleSearch(searchQuery)}
            disabled={isSearching}
            className="w-full gap-2"
          >
            <Search className="w-4 h-4" />
            {isSearching ? 'Suche...' : 'Suchen'}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">
              {results.length} Ergebnis{results.length !== 1 ? 'se' : ''}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {results.map(doc => (
                <div key={doc.id} className="p-3 border border-gray-200 rounded hover:bg-gray-50">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900">{doc.title}</h4>
                      <p className="text-xs text-gray-600 truncate mt-1">{doc.description}</p>
                      
                      <div className="flex flex-wrap gap-1 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {doc.document_type}
                        </Badge>
                        {doc.tags?.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(doc.created_date).toLocaleDateString('de-DE')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {searchQuery && results.length === 0 && !isSearching && (
        <Card>
          <CardContent className="pt-4 text-center text-gray-500 text-sm">
            Keine Dokumente gefunden für "{searchQuery}"
          </CardContent>
        </Card>
      )}
    </div>
  );
}