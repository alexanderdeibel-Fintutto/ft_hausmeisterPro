import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, Download, Eye } from 'lucide-react';

export default function DocumentAuditTrail({ document }) {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('all');
  const [searchUser, setSearchUser] = useState('');

  const ACTION_ICONS = {
    create: '➕',
    update: '✏️',
    delete: '🗑️',
    view: '👁️',
    share: '🔗',
    download: '⬇️',
    export: '📤'
  };

  const ACTION_COLORS = {
    create: 'bg-green-100 text-green-800',
    update: 'bg-blue-100 text-blue-800',
    delete: 'bg-red-100 text-red-800',
    view: 'bg-gray-100 text-gray-800',
    share: 'bg-purple-100 text-purple-800',
    download: 'bg-orange-100 text-orange-800',
    export: 'bg-yellow-100 text-yellow-800'
  };

  useEffect(() => {
    loadAuditLogs();
  }, [document?.id]);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      const logs = await base44.asServiceRole.entities.AuditLog.filter(
        { entity_id: document?.id, entity_type: 'Document' },
        '-timestamp',
        100
      );
      setAuditLogs(logs || []);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = auditLogs.filter(log => {
    if (actionFilter !== 'all' && log.action !== actionFilter) return false;
    if (searchUser && !log.user_email?.toLowerCase().includes(searchUser.toLowerCase())) return false;
    return true;
  });

  if (loading) {
    return <div className="text-center py-4 text-gray-500 text-sm">Lädt Audit-Trail...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Audit-Trail ({auditLogs.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="grid grid-cols-2 gap-2">
          <Input
            placeholder="Benutzer filtern..."
            value={searchUser}
            onChange={(e) => setSearchUser(e.target.value)}
            className="text-sm"
          />
          <Select value={actionFilter} onValueChange={setActionFilter}>
            <SelectTrigger className="text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle Aktionen</SelectItem>
              <SelectItem value="view">Ansicht</SelectItem>
              <SelectItem value="download">Download</SelectItem>
              <SelectItem value="share">Freigabe</SelectItem>
              <SelectItem value="update">Aktualisierung</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Audit Logs */}
        {filteredLogs.length > 0 ? (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredLogs.map(log => (
              <div key={log.id} className="p-3 border border-gray-200 rounded">
                <div className="flex items-start gap-3">
                  <span className="text-xl">{ACTION_ICONS[log.action] || '📋'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={`text-xs ${ACTION_COLORS[log.action]}`}>
                        {log.action.charAt(0).toUpperCase() + log.action.slice(1)}
                      </Badge>
                      <p className="text-xs font-medium text-gray-900">{log.user_email}</p>
                    </div>
                    <p className="text-xs text-gray-600 mb-2">
                      {new Date(log.timestamp).toLocaleString('de-DE')}
                    </p>
                    {log.old_values && log.new_values && (
                      <div className="text-xs text-gray-700 bg-gray-50 p-2 rounded">
                        <p className="font-medium">Änderungen:</p>
                        {Object.entries(log.new_values).map(([key, value]) => (
                          log.old_values[key] !== value && (
                            <p key={key} className="text-xs mt-1">
                              <span className="text-red-600">{log.old_values[key]}</span>
                              {' → '}
                              <span className="text-green-600">{value}</span>
                            </p>
                          )
                        ))}
                      </div>
                    )}
                    {log.ip_address && (
                      <p className="text-xs text-gray-500 mt-2">IP: {log.ip_address}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 text-xs py-4">Keine Audit-Logs</p>
        )}
      </CardContent>
    </Card>
  );
}