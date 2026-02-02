import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Database, Search } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function RAGInterface() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);

    try {
      const response = await base44.functions.invoke('ragPipeline', { query, topK: 5 });
      setResults(response.data.retrievedDocs);
      toast.success('RAG Abruf erfolgreich');
    } catch (err) {
      toast.error('RAG Fehler: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Database className="w-4 h-4" />
          RAG Pipeline
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-1">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="RAG Query..."
            className="text-xs"
          />
          <Button onClick={handleSearch} disabled={loading} size="sm" className="gap-1">
            <Search className="w-3 h-3" />
          </Button>
        </div>
        <div className="space-y-1 max-h-40 overflow-y-auto">
          {results.map(r => (
            <div key={r.id} className="p-2 bg-gray-50 rounded text-xs">
              <p className="font-medium">{r.title}</p>
              <p className="text-gray-600 text-xs">{r.excerpt}</p>
              <Badge className="mt-1 text-xs">{(r.relevance * 100).toFixed(0)}%</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}