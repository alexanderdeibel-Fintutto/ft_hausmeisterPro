import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Wand2 } from 'lucide-react';

export default function SemanticSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([
    { id: 1, title: 'Q3 Budget Report', relevance: 98, type: 'document' },
    { id: 2, title: 'Financial Overview 2024', relevance: 94, type: 'document' },
    { id: 3, title: 'Budget Meeting Notes', relevance: 87, type: 'note' }
  ]);

  const handleSearch = async (e) => {
    const value = e.target.value;
    setQuery(value);
    if (value.trim()) {
      // Semantic search simulation
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Wand2 className="w-4 h-4 text-purple-600" />
          Semantic Search
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={query}
            onChange={handleSearch}
            placeholder="Semantic query..."
            className="pl-8 text-xs"
          />
        </div>
        {query && (
          <div className="space-y-1">
            {results.map(r => (
              <div key={r.id} className="p-1.5 bg-gray-50 rounded text-xs flex items-center justify-between">
                <span className="flex-1">{r.title}</span>
                <Badge className="bg-purple-100 text-purple-800">{r.relevance}%</Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}