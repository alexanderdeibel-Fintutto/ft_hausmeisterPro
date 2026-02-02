import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, MapPin } from 'lucide-react';

/**
 * Highlight search query in text
 */
const highlightText = (text, query) => {
  if (!query) return text;
  
  const regex = new RegExp(`(${query})`, 'gi');
  const parts = text.split(regex);
  
  return parts.map((part, idx) =>
    regex.test(part) ? (
      <mark key={idx} className="bg-yellow-200 font-semibold">
        {part}
      </mark>
    ) : (
      part
    )
  );
};

export default function SearchResults({
  results = [],
  query = '',
  loading = false,
  onResultClick = null
}) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-gray-200 animate-pulse rounded" />
        ))}
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">
          {query ? `Keine Ergebnisse für "${query}"` : 'Geben Sie einen Suchbegriff ein'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {results.map((result, idx) => (
        <Card
          key={idx}
          onClick={() => onResultClick?.(result)}
          className="cursor-pointer hover:shadow-md transition-shadow"
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 mb-1">
                  {highlightText(result.title, query)}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                  {highlightText(result.description, query)}
                </p>
                
                {/* Metadata */}
                <div className="flex items-center gap-2 flex-wrap">
                  {result.category && (
                    <Badge variant="secondary" className="text-xs">
                      {result.category}
                    </Badge>
                  )}
                  {result.tags?.map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {result.date && (
                    <span className="text-xs text-gray-500">
                      {new Date(result.date).toLocaleDateString('de-DE')}
                    </span>
                  )}
                </div>

                {/* Match Score */}
                {result.relevance && (
                  <div className="mt-2 w-24 h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500"
                      style={{ width: `${result.relevance * 100}%` }}
                    />
                  </div>
                )}
              </div>

              {result.type === 'location' && (
                <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0 mt-1" />
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}