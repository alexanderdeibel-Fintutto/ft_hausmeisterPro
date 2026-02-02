import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { GitCompare, ArrowRight, Loader } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentVersionComparison({ documentId, versions = [] }) {
  const [selectedVersions, setSelectedVersions] = useState([null, null]);
  const [comparison, setComparison] = useState(null);
  const [isComparing, setIsComparing] = useState(false);

  const handleCompare = async () => {
    if (!selectedVersions[0] || !selectedVersions[1]) {
      toast.error('Zwei Versionen erforderlich');
      return;
    }

    setIsComparing(true);
    try {
      const v1 = versions.find(v => v.id === selectedVersions[0]);
      const v2 = versions.find(v => v.id === selectedVersions[1]);

      if (!v1 || !v2) {
        toast.error('Versionen nicht gefunden');
        return;
      }

      // Calculate differences
      const differences = [];
      const allKeys = new Set([
        ...Object.keys(v1.data || {}),
        ...Object.keys(v2.data || {})
      ]);

      allKeys.forEach(key => {
        if (v1.data?.[key] !== v2.data?.[key]) {
          differences.push({
            field: key,
            oldValue: v1.data?.[key],
            newValue: v2.data?.[key]
          });
        }
      });

      setComparison({
        version1: v1,
        version2: v2,
        differences,
        changeCount: differences.length
      });

      toast.success(`${differences.length} Unterschiede gefunden`);
    } catch (error) {
      console.error('Compare error:', error);
      toast.error('Fehler beim Vergleich');
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <GitCompare className="w-4 h-4" />
          Versionsvergleich
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Version Selection */}
        <div className="grid grid-cols-3 gap-2 items-end">
          <div>
            <label className="text-xs font-medium text-gray-700">Version 1</label>
            <Select value={selectedVersions[0] || ''} onValueChange={(v) => setSelectedVersions([v, selectedVersions[1]])}>
              <SelectTrigger className="text-sm mt-1">
                <SelectValue placeholder="Wählen..." />
              </SelectTrigger>
              <SelectContent>
                {versions.map(v => (
                  <SelectItem key={v.id} value={v.id}>
                    {new Date(v.created_date).toLocaleDateString('de-DE')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-center pb-2">
            <ArrowRight className="w-4 h-4 text-gray-400" />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700">Version 2</label>
            <Select value={selectedVersions[1] || ''} onValueChange={(v) => setSelectedVersions([selectedVersions[0], v])}>
              <SelectTrigger className="text-sm mt-1">
                <SelectValue placeholder="Wählen..." />
              </SelectTrigger>
              <SelectContent>
                {versions.map(v => (
                  <SelectItem key={v.id} value={v.id}>
                    {new Date(v.created_date).toLocaleDateString('de-DE')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          onClick={handleCompare}
          disabled={isComparing || !selectedVersions[0] || !selectedVersions[1]}
          className="w-full gap-2"
        >
          {isComparing ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              Vergleiche...
            </>
          ) : (
            <>
              <GitCompare className="w-4 h-4" />
              Vergleichen
            </>
          )}
        </Button>

        {/* Comparison Results */}
        {comparison && (
          <div className="space-y-3 p-3 bg-gray-50 rounded">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-gray-900">
                {comparison.changeCount} Unterschied{comparison.changeCount !== 1 ? 'e' : ''}
              </p>
              <Badge className="text-xs">
                {Math.round((comparison.changeCount / Object.keys(comparison.version1.data || {}).length) * 100)}% geändert
              </Badge>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {comparison.differences.map((diff, idx) => (
                <div key={idx} className="p-2 bg-white rounded border border-gray-200 text-xs">
                  <p className="font-medium text-gray-900">{diff.field}</p>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <div>
                      <p className="text-xs text-gray-600">Alt:</p>
                      <p className="text-xs font-mono text-red-600 truncate">
                        {String(diff.oldValue).substring(0, 30)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Neu:</p>
                      <p className="text-xs font-mono text-green-600 truncate">
                        {String(diff.newValue).substring(0, 30)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}