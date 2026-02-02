import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Globe, Plus, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function CustomDomainsManager() {
  const [domains, setDomains] = useState([
    { id: 1, domain: 'documents.mycompany.com', status: 'verified', ssl: true },
    { id: 2, domain: 'docs.enterprise.io', status: 'pending', ssl: false },
    { id: 3, domain: 'storage.client.com', status: 'failed', ssl: false, error: 'DNS not configured' }
  ]);

  const [newDomain, setNewDomain] = useState('');

  const handleAddDomain = () => {
    if (!newDomain.trim()) {
      toast.error('Domain erforderlich');
      return;
    }

    const domain = {
      id: Math.max(...domains.map(d => d.id), 0) + 1,
      domain: newDomain,
      status: 'pending',
      ssl: false
    };

    setDomains([...domains, domain]);
    setNewDomain('');
    toast.success('Domain hinzugefügt');
  };

  const handleVerify = (id) => {
    setDomains(domains.map(d =>
      d.id === id ? { ...d, status: 'verified', ssl: true } : d
    ));
    toast.success('Domain verifiziert');
  };

  const handleDelete = (id) => {
    setDomains(domains.filter(d => d.id !== id));
    toast.success('Domain gelöscht');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Globe className="w-4 h-4" />
          Custom Domains
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Add Domain */}
        <div className="flex gap-2">
          <Input
            placeholder="Domäne eingeben..."
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            className="text-xs"
          />
          <Button onClick={handleAddDomain} className="gap-1 text-xs">
            <Plus className="w-3 h-3" />
            Hinzufügen
          </Button>
        </div>

        {/* Domains List */}
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {domains.map(domain => (
            <div key={domain.id} className="p-2 bg-gray-50 rounded text-xs border">
              <div className="flex items-start justify-between mb-1">
                <div className="flex items-center gap-2 flex-1">
                  {domain.status === 'verified' ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-yellow-600" />
                  )}
                  <p className="font-medium text-gray-900">{domain.domain}</p>
                </div>
                <div className="flex items-center gap-1">
                  {domain.ssl && <Badge className="bg-green-100 text-green-800 text-xs">SSL</Badge>}
                  <Badge className={
                    domain.status === 'verified' ? 'bg-green-100 text-green-800' :
                    domain.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {domain.status}
                  </Badge>
                </div>
              </div>

              {domain.error && (
                <p className="text-red-600 text-xs ml-6 mb-1">{domain.error}</p>
              )}

              <div className="flex gap-1 ml-6">
                {domain.status === 'pending' && (
                  <Button
                    onClick={() => handleVerify(domain.id)}
                    size="sm"
                    className="flex-1 h-6 text-xs"
                  >
                    Verifizieren
                  </Button>
                )}
                <Button
                  onClick={() => handleDelete(domain.id)}
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0"
                >
                  <Trash2 className="w-3 h-3 text-red-600" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Info */}
        <div className="p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
          Aktualisieren Sie Ihre DNS-Einstellungen, um die Domain zu verifizieren.
        </div>
      </CardContent>
    </Card>
  );
}