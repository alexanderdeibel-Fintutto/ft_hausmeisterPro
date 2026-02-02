import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Calendar, User, ExternalLink, Trash2, Search, History, Bell, Lock } from 'lucide-react';
import { toast } from 'sonner';
import BatchShareActions, { ShareCheckbox } from './BatchShareActions';
import ShareAuditHistory from './ShareAuditHistory';
import DocumentEncryptionStatus from './DocumentEncryptionStatus';
import DocumentAccessLog from './DocumentAccessLog';
import ShareAnalytics from './ShareAnalytics';
import ShareNotifications from './ShareNotifications';
import SharePermissions from './SharePermissions';

export default function CrossAppSharedDocuments() {
  const [shares, setShares] = useState([]);
  const [filteredShares, setFilteredShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterApp, setFilterApp] = useState('all');
  const [filterAccess, setFilterAccess] = useState('all');
  const [syncInterval, setSyncInterval] = useState(null);
  const [selectedShares, setSelectedShares] = useState(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyDocId, setHistoryDocId] = useState(null);
  const [accessLogDocId, setAccessLogDocId] = useState(null);
  const [accessLogOpen, setAccessLogOpen] = useState(false);
  const [analyticsDocId, setAnalyticsDocId] = useState(null);
  const [notificationShareId, setNotificationShareId] = useState(null);
  const [permissionsShareId, setPermissionsShareId] = useState(null);
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    loadData();
    
    // Real-time polling every 10 seconds
    const interval = setInterval(loadData, 10000);
    setSyncInterval(interval);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    applyFilters();
  }, [shares, searchQuery, filterApp, filterAccess]);

  const loadData = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      // Get all shares where user is recipient
      const allShares = await base44.asServiceRole.entities.DocumentShare.filter({
        shared_with_email: currentUser.email,
        status: 'active'
      });

      setShares(allShares);
    } catch (error) {
      console.error('Load error:', error);
      if (shares.length === 0) {
        toast.error('Fehler beim Laden der Dokumente', { duration: 3000 });
      }
    } finally {
      if (loading) setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = shares;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(share =>
        share.document_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        share.shared_by_name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // App filter
    if (filterApp !== 'all') {
      filtered = filtered.filter(share => share.source_app === filterApp);
    }

    // Access level filter
    if (filterAccess !== 'all') {
      filtered = filtered.filter(share => share.access_level === filterAccess);
    }

    setFilteredShares(filtered);
  };

  const handleRevoke = async (shareId) => {
    try {
      await base44.asServiceRole.entities.DocumentShare.update(shareId, {
        status: 'revoked'
      });

      // Track analytics
      try {
        await base44.functions.invoke('trackShareAnalytics', {
          action: 'revoked',
          share_id: shareId,
          document_id: shares.find(s => s.id === shareId)?.document_id
        });
      } catch (e) {
        console.warn('Analytics tracking failed:', e);
      }

      setShares(shares.filter(s => s.id !== shareId));
      toast.success('Freigabe widerrufen');
      setCurrentPage(1);
    } catch (error) {
      console.error('Revoke error:', error);
      toast.error('Fehler beim Widerrufen');
    }
  };

  const handleSelectShare = (shareId) => {
    const newSelected = new Set(selectedShares);
    if (newSelected.has(shareId)) {
      newSelected.delete(shareId);
    } else {
      newSelected.add(shareId);
    }
    setSelectedShares(newSelected);
  };

  const handleBatchUpdate = () => {
    loadData();
    setSelectedShares(new Set());
    setCurrentPage(1);
  };

  // Pagination
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIdx = startIdx + ITEMS_PER_PAGE;
  const paginatedShares = filteredShares.slice(startIdx, endIdx);
  const totalPages = Math.ceil(filteredShares.length / ITEMS_PER_PAGE);

  const getAppBadgeColor = (app) => {
    return app === 'hausmeisterpro' ? 'bg-blue-100 text-blue-800' : 
           app === 'mietrecht' ? 'bg-purple-100 text-purple-800' : 
           'bg-gray-100 text-gray-800';
  };

  const getAccessBadgeColor = (level) => {
    return level === 'view' ? 'bg-green-100 text-green-800' :
           level === 'download' ? 'bg-yellow-100 text-yellow-800' :
           'bg-red-100 text-red-800';
  };

  if (loading && shares.length === 0) {
    return <div className="p-8 text-center text-gray-500">Lädt...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-col sm:flex-row gap-4">
        <h2 className="text-xl font-bold text-gray-900">Mit mir geteilte Dokumente</h2>
        <Badge variant="outline">{filteredShares.length} / {shares.length}</Badge>
      </div>

      {/* Batch Actions */}
      {selectedShares.size > 0 && (
        <BatchShareActions
          shares={filteredShares}
          onSelectionChange={(count) => {}}
          onSharesUpdated={handleBatchUpdate}
        />
      )}

      {/* Filter & Search */}
      <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Dokument oder Person suchen..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select value={filterApp} onValueChange={setFilterApp}>
            <SelectTrigger className="text-sm">
              <SelectValue placeholder="App filtern" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle Apps</SelectItem>
              <SelectItem value="hausmeisterpro">HausmeisterPro</SelectItem>
              <SelectItem value="mietrecht">MietRecht</SelectItem>
              <SelectItem value="core">Core</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterAccess} onValueChange={setFilterAccess}>
            <SelectTrigger className="text-sm">
              <SelectValue placeholder="Zugriff filtern" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle Zugriffe</SelectItem>
              <SelectItem value="view">Nur Ansicht</SelectItem>
              <SelectItem value="download">Download</SelectItem>
              <SelectItem value="edit">Bearbeitung</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filteredShares.length === 0 ? (
        <Card className="p-8 text-center border-dashed">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500">Noch keine Dokumente mit dir geteilt</p>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-1">
            {paginatedShares.map(share => {
            const isExpired = share.expires_at && new Date(share.expires_at) < new Date();
            return (
              <Card key={share.id} className={isExpired ? 'opacity-50' : ''}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="mt-1">
                      <ShareCheckbox
                        shareId={share.id}
                        isSelected={selectedShares.has(share.id)}
                        onChange={handleSelectShare}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <h3 className="font-semibold text-gray-900 truncate">{share.document_id}</h3>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-3">
                        <Badge className={getAppBadgeColor(share.source_app)}>
                          {share.source_app === 'hausmeisterpro' ? 'HausmeisterPro' :
                           share.source_app === 'mietrecht' ? 'MietRecht' : 'Core'}
                        </Badge>
                        <Badge className={getAccessBadgeColor(share.access_level)}>
                          {share.access_level === 'view' ? '👁️ Ansicht' :
                           share.access_level === 'download' ? '⬇️ Download' : '✏️ Bearbeitung'}
                        </Badge>
                        <DocumentEncryptionStatus isEncrypted={share.is_encrypted} />
                        {isExpired && <Badge variant="destructive">Abgelaufen</Badge>}
                      </div>

                      <div className="text-xs text-gray-500 space-y-1">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span>Geteilt von {share.shared_by_name}</span>
                        </div>
                        {share.expires_at && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>Läuft ab am {new Date(share.expires_at).toLocaleDateString('de-DE')}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-1 flex-wrap">
                      <Button
                        size="sm"
                        variant="ghost"
                        title="Audit-Historie"
                        onClick={() => {
                          setHistoryDocId(share.document_id);
                          setHistoryOpen(true);
                        }}
                      >
                        <History className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        title="Zugriffsverlauf"
                        onClick={() => {
                          setAccessLogDocId(share.document_id);
                          setAccessLogOpen(true);
                        }}
                      >
                        <Search className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        title="Analytik"
                        onClick={() => setAnalyticsDocId(share.document_id)}
                      >
                        <Bell className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        title="Berechtigung ändern"
                        onClick={() => setPermissionsShareId(share.id)}
                      >
                        <Lock className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => window.open(`/${share.source_app}/documents/${share.document_id}`)}
                        disabled={isExpired}
                        title="Öffnen"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRevoke(share.id)}
                        className="text-red-600 hover:text-red-700"
                        title="Widerrufen"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
              <Button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                size="sm"
                variant="outline"
              >
                Zurück
              </Button>

              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <Button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      size="sm"
                      variant={currentPage === page ? 'default' : 'outline'}
                    >
                      {page}
                    </Button>
                  );
                })}
                {totalPages > 5 && <span className="text-xs text-gray-500">... {totalPages}</span>}
              </div>

              <Button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                size="sm"
                variant="outline"
              >
                Weiter
              </Button>
            </div>
          )}
        </>
      )}

      <ShareAuditHistory
        documentId={historyDocId}
        open={historyOpen}
        onOpenChange={setHistoryOpen}
      />

      {/* Access Log Modal */}
      {accessLogDocId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-96">
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Zugriffsverlauf</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setAccessLogDocId(null);
                  setAccessLogOpen(false);
                }}
              >
                ×
              </Button>
            </CardHeader>
            <CardContent className="overflow-y-auto max-h-64">
              <DocumentAccessLog documentId={accessLogDocId} />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Analytics Modal */}
      {analyticsDocId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-96">
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Freigabe-Analytik</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAnalyticsDocId(null)}
              >
                ×
              </Button>
            </CardHeader>
            <CardContent className="overflow-y-auto max-h-64">
              <ShareAnalytics documentId={analyticsDocId} />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Permissions Modal */}
      {permissionsShareId && (() => {
        const selectedShare = shares.find(s => s.id === permissionsShareId);
        return selectedShare ? (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
              <CardHeader className="flex items-center justify-between">
                <CardTitle>Berechtigung ändern</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPermissionsShareId(null)}
                >
                  ×
                </Button>
              </CardHeader>
              <CardContent>
                <SharePermissions 
                  share={selectedShare}
                  onPermissionChanged={() => {
                    loadData();
                    setPermissionsShareId(null);
                  }}
                />
              </CardContent>
            </Card>
          </div>
        ) : null;
      })()}
    </div>
  );
}