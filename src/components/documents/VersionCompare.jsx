import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GitCompare, ChevronDown, ChevronUp } from 'lucide-react';

export default function VersionCompare({ versions }) {
  const [compareV1, setCompareV1] = useState(null);
  const [compareV2, setCompareV2] = useState(null);
  const [expanded, setExpanded] = useState(false);

  if (!versions || versions.length < 2) {
    return (
      <Card>
        <CardContent className="pt-6 text-center text-gray-500 text-sm">
          Mindestens 2 Versionen erforderlich zum Vergleich
        </CardContent>
      </Card>
    );
  }

  const v1 = versions.find(v => v.version_number === parseInt(compareV1));
  const v2 = versions.find(v => v.version_number === parseInt(compareV2));

  const getDifferences = () => {
    if (!v1 || !v2) return [];

    const diffs = [];
    const v1Changes = v1.changes || {};
    const v2Changes = v2.changes || {};

    Object.keys({ ...v1Changes, ...v2Changes }).forEach(key => {
      if (v1Changes[key] !== v2Changes[key]) {
        diffs.push({
          field: key,
          oldValue: v1Changes[key],
          newValue: v2Changes[key]
        });
      }
    });

    return diffs;
  };

  const differences = getDifferences();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <GitCompare className="w-4 h-4" />
          Versionen vergleichen
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-medium text-gray-700">Version 1</label>
            <Select value={compareV1 || ''} onValueChange={setCompareV1}>
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Wählen..." />
              </SelectTrigger>
              <SelectContent>
                {versions.map(v => (
                  <SelectItem key={v.id} value={v.version_number.toString()}>
                    V{v.version_number} - {new Date(v.created_date).toLocaleDateString('de-DE')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700">Version 2</label>
            <Select value={compareV2 || ''} onValueChange={setCompareV2}>
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Wählen..." />
              </SelectTrigger>
              <SelectContent>
                {versions.map(v => (
                  <SelectItem key={v.id} value={v.version_number.toString()}>
                    V{v.version_number} - {new Date(v.created_date).toLocaleDateString('de-DE')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {v1 && v2 && (
          <div className="space-y-2">
            <Button
              onClick={() => setExpanded(!expanded)}
              variant="outline"
              className="w-full text-sm gap-2"
            >
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {differences.length} Unterschiede
            </Button>

            {expanded && (
              <div className="space-y-2 bg-gray-50 p-3 rounded max-h-64 overflow-y-auto">
                {differences.length === 0 ? (
                  <p className="text-xs text-gray-500 text-center">Keine Unterschiede</p>
                ) : (
                  differences.map((diff, idx) => (
                    <div key={idx} className="text-xs space-y-1 pb-2 border-b last:border-0">
                      <p className="font-medium text-gray-900">{diff.field}</p>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-red-50 p-2 rounded">
                          <p className="text-red-700 truncate">{String(diff.oldValue).substring(0, 30)}</p>
                        </div>
                        <div className="bg-green-50 p-2 rounded">
                          <p className="text-green-700 truncate">{String(diff.newValue).substring(0, 30)}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}