import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Search, X, CheckSquare, FileText, MessageSquare } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useQuery } from '@tanstack/react-query';

export default function GlobalSearch() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const { data: searchResults = { tasks: [], documents: [], messages: [] } } = useQuery({
    queryKey: ['globalSearch', searchQuery],
    queryFn: async () => {
      if (searchQuery.length < 2) return { tasks: [], documents: [], messages: [] };

      const [tasks, documents, messages] = await Promise.all([
        base44.entities.Task.list(),
        base44.entities.TeamDocument.list(),
        base44.entities.TeamMessage.list()
      ]);

      const query = searchQuery.toLowerCase();

      return {
        tasks: tasks.filter(t => t.title.toLowerCase().includes(query) || t.description?.toLowerCase().includes(query)).slice(0, 5),
        documents: documents.filter(d => d.title.toLowerCase().includes(query) || d.content?.toLowerCase().includes(query)).slice(0, 5),
        messages: messages.filter(m => m.content.toLowerCase().includes(query)).slice(0, 5)
      };
    },
    enabled: searchQuery.length >= 2
  });

  const hasResults = searchResults.tasks.length > 0 || searchResults.documents.length > 0 || searchResults.messages.length > 0;

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Suche Tasks, Dokumente, Nachrichten..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          className="pl-10 pr-10"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-2.5"
          >
            <X className="h-4 w-4 text-gray-400" />
          </button>
        )}
      </div>

      {isOpen && searchQuery.length >= 2 && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <Card className="absolute top-full left-0 right-0 z-50 mt-2 max-h-96 overflow-y-auto">
            <CardContent className="p-0">
              {hasResults ? (
                <div className="space-y-3 p-3">
                  {searchResults.tasks.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2">Tasks</p>
                      <div className="space-y-1">
                        {searchResults.tasks.map(task => (
                          <div key={task.id} className="p-2 hover:bg-gray-50 rounded cursor-pointer flex items-start gap-2">
                            <CheckSquare className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{task.title}</p>
                              <p className="text-xs text-gray-500">{task.status}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.documents.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2">Dokumente</p>
                      <div className="space-y-1">
                        {searchResults.documents.map(doc => (
                          <div key={doc.id} className="p-2 hover:bg-gray-50 rounded cursor-pointer flex items-start gap-2">
                            <FileText className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{doc.title}</p>
                              <p className="text-xs text-gray-500">{doc.category}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.messages.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2">Nachrichten</p>
                      <div className="space-y-1">
                        {searchResults.messages.map(msg => (
                          <div key={msg.id} className="p-2 hover:bg-gray-50 rounded cursor-pointer flex items-start gap-2">
                            <MessageSquare className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm truncate">{msg.content.substring(0, 50)}</p>
                              <p className="text-xs text-gray-500">{msg.author_email}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 text-center text-sm text-gray-500">
                  Keine Ergebnisse gefunden
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}