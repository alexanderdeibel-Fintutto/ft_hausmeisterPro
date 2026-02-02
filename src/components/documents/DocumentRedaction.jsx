import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentRedaction({ document }) {
  const [redactions, setRedactions] = useState([]);
  const [newRedaction, setNewRedaction] = useState('');
  const [isRedacted, setIsRedacted] = useState(false);

  const handleAddRedaction = () => {
    if (!newRedaction.trim()) {
      toast.error('Suchbegriff erforderlich');
      return;
    }

    setRedactions([...redactions, { id: Date.now(), term: newRedaction }]);
    setNewRedaction('');
    toast.success('Wort zur Schwärzung hinzugefügt');
  };

  const handleToggleRedaction = () => {
    setIsRedacted(!isRedacted);
    toast.success(`Schwärzung ${isRedacted ? 'deaktiviert' : 'aktiviert'}`);
  };

  const handleRemoveRedaction = (id) => {
    setRedactions(redactions.filter(r => r.id !== id));
    toast.success('Schwärzung entfernt');
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          Redaction & Masking
        </CardTitle>
        <Button
          onClick={handleToggleRedaction}
          size="sm"
          variant={isRedacted ? 'default' : 'outline'}
          className="gap-1"
        >
          {isRedacted ? (
            <>
              <EyeOff className="w-3 h-3" />
              Aktiv
            </>
          ) : (
            <>
              <Eye className="w-3 h-3" />
              Inaktiv
            </>
          )}
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Input
            placeholder="Zu schwärzender Text..."
            value={newRedaction}
            onChange={(e) => setNewRedaction(e.target.value)}
            className="text-sm"
            onKeyPress={(e) => e.key === 'Enter' && handleAddRedaction()}
          />
          <Button onClick={handleAddRedaction} size="sm">
            +
          </Button>
        </div>

        {redactions.length > 0 ? (
          <div className="space-y-1">
            {redactions.map(redaction => (
              <div key={redaction.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs">
                <p className="font-mono text-gray-900">{redaction.term}</p>
                <Button
                  onClick={() => handleRemoveRedaction(redaction.id)}
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0"
                >
                  ×
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-xs py-2">Keine Schwärzungen</p>
        )}

        {redactions.length > 0 && (
          <div className="p-2 bg-yellow-50 rounded border border-yellow-200 text-xs text-yellow-800">
            {redactions.length} Begriff(e) werden {isRedacted ? 'geschwärzt' : 'nicht geschwärzt'}
          </div>
        )}
      </CardContent>
    </Card>
  );
}