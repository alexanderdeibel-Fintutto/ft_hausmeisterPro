import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Settings, Trash2, Search, Lock } from 'lucide-react';
import { toast } from 'sonner';

export default function ShareManagementPanel() {
  const [shares, setShares] = useState([]);
  const [filteredShares, setFilteredShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedShares, setSelectedShares] = useState(new Set());
  const [batchAction, setBatchAction] = useState('revoke');

  useEffect(() => {
    loadShares();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [shares, searchQuery, filterStatus]);

  const loadShares = async () => {
    try {
      setLoading(true);
      const allShares = await base44.asServiceRole.entities.DocumentShare.list();
      setShares(allShares);
    } catch (error) {
      console.error('Load error:', error);
      toast.error('Fehler beim Laden der Freigaben');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = shares;

    if (searchQuery) {
      filtered = filtered.filter(s =>
        s.document_id?.includes(searchQuery) ||
        s.shared_with_email?.includes(searchQuery) ||
        s.shared_by_name?.includes(searchQuery)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(s => s.status === filterStatus);
    }

    setFilteredShares(filtered);
  };

  const toggleShareSelect = (shareId) => {
    const newSelected = new Set(selectedShares);
    if (newSelected.has(shareId)) {
      newSelected.delete(shareId);
    } else {
      newSelected.add(shareId);
    }
    setSelectedShares(newSelected);
  };

  const executeBatchAction = async () => {
    if (selectedShares.size === 0) {
      toast.error('Keine Freigaben ausgewählt');
      return;
    }

    const confirmed = window.confirm(
      `${batchAction === 'revoke' ? 'Widerrufen' : 'Aktualisieren'} für ${selectedShares.size} Freigabe(n)?`
    );

    if (!confirmed) return;

    setLoading(true);
    try {
      for (const shareId of selectedShares) {
        if (batchAction === 'revoke') {
          await base44.asServiceRole.entities.DocumentShare.update(shareId, {
            status: 'revoked'
          });
        }
      }

      setSelectedShares(new Set());
      await loadShares();
      toast.success(`${selectedShares.size} Freigabe(n) aktualisiert`);
    } catch (error) {
      console.error('Batch action error:', error);
      toast.error('Fehler bei Batch-Operation');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      revoked: 'bg-red-100 text-red-800',
      expired: 'bg-yellow-100 text-yellow-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading && shares.length === 0) {
    return <div className="p-8 text-center text-gray-500">Lädt...</div>;
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Share-Management ({filteredShares.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filter & Search */}
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Dokument, Email oder Person suchen..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle Status</SelectItem>
                  <SelectItem value="active">Aktiv</SelectItem>
                  <SelectItem value="revoked">Widerrufen</SelectItem>
                  <SelectItem value="expired">Abgelaufen</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Batch Actions */}
          {selectedShares.size > 0 && (
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 space-y-3">
              <p className="text-sm font-medium text-gray-900">
                {selectedShares.size} Freigabe(n) ausgewählt
              </p>
              <div className="flex gap-2">
                <Select value={batchAction} onValueChange={setBatchAction}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="revoke">Widerrufen</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  onClick={executeBatchAction}
                  disabled={loading}
                  variant="default"
                >
                  Anwenden
                </Button>
              </div>
            </div>
          )}

          {/* Shares List */}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredShares.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Keine Freigaben gefunden</p>
            ) : (
              filteredShares.map(share => (
                <div
                  key={share.id}
                  className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={selectedShares.has(share.id)}
                    onChange={() => toggleShareSelect(share.id)}
                    className="w-4 h-4"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{share.document_id}</p>
                    <p className="text-xs text-gray-500">
                      {share.shared_with_email} ← {share.shared_by_name}
                    </p>
                  </div>
                  <Badge className={getStatusBadge(share.status)}>
                    {share.status}
                  </Badge>
                  <Badge variant="outline">{share.access_level}</Badge>
                </div>
              ))
            )}
          </div>

          <div className="text-xs text-gray-500 pt-2 border-t">
            Insgesamt: {shares.length} | Aktiv: {shares.filter(s => s.status === 'active').length}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}