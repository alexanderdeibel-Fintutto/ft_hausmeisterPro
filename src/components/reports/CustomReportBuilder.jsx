import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Download } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import MultiFormatExport from '@/components/export/MultiFormatExport';

export default function CustomReportBuilder() {
  const [report, setReport] = useState({
    title: 'Neuer Bericht',
    entities: [],
    filters: [],
    columns: []
  });
  const [data, setData] = useState([]);
  const [generating, setGenerating] = useState(false);

  const availableEntities = [
    { value: 'Task', label: '📋 Aufgaben' },
    { value: 'TimeEntry', label: '⏱️ Zeiteinträge' },
    { value: 'MeterReading', label: '📊 Zählerstände' },
    { value: 'Building', label: '🏢 Gebäude' }
  ];

  const addEntity = (entityName) => {
    if (!report.entities.includes(entityName)) {
      setReport({ ...report, entities: [...report.entities, entityName] });
    }
  };

  const addFilter = () => {
    setReport({
      ...report,
      filters: [...report.filters, { field: '', operator: '=', value: '' }]
    });
  };

  const generateReport = async () => {
    setGenerating(true);
    try {
      let allData = [];

      for (const entityName of report.entities) {
        const entityData = await base44.entities[entityName].list();
        allData = [...allData, ...entityData.map(d => ({ ...d, _entity: entityName }))];
      }

      // Apply filters
      report.filters.forEach(filter => {
        if (filter.field && filter.value) {
          allData = allData.filter(item => {
            const itemValue = item[filter.field];
            if (filter.operator === '=') return itemValue === filter.value;
            if (filter.operator === '!=') return itemValue !== filter.value;
            if (filter.operator === '>') return itemValue > filter.value;
            if (filter.operator === '<') return itemValue < filter.value;
            return true;
          });
        }
      });

      setData(allData);
      toast.success(`✅ ${allData.length} Einträge gefunden`);
    } catch (error) {
      toast.error('Report-Generierung fehlgeschlagen');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="p-6">
          <h3 className="text-xl font-bold mb-6">📊 Report Builder</h3>

          {/* Title */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Report-Titel</label>
            <Input
              value={report.title}
              onChange={(e) => setReport({ ...report, title: e.target.value })}
              placeholder="z.B. Monatsbericht Januar"
            />
          </div>

          {/* Entities */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Datenquellen</label>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {availableEntities.map(entity => (
                <button
                  key={entity.value}
                  onClick={() => addEntity(entity.value)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    report.entities.includes(entity.value)
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  {entity.label}
                </button>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium">Filter</label>
              <Button variant="outline" size="sm" onClick={addFilter}>
                <Plus className="w-4 h-4 mr-1" />
                Filter
              </Button>
            </div>
            <div className="space-y-2">
              {report.filters.map((filter, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input
                    placeholder="Feld (z.B. status)"
                    value={filter.field}
                    onChange={(e) => {
                      const newFilters = [...report.filters];
                      newFilters[idx].field = e.target.value;
                      setReport({ ...report, filters: newFilters });
                    }}
                    className="flex-1"
                  />
                  <select
                    value={filter.operator}
                    onChange={(e) => {
                      const newFilters = [...report.filters];
                      newFilters[idx].operator = e.target.value;
                      setReport({ ...report, filters: newFilters });
                    }}
                    className="px-3 border rounded-lg"
                  >
                    <option value="=">=</option>
                    <option value="!=">!=</option>
                    <option value=">">&gt;</option>
                    <option value="<">&lt;</option>
                  </select>
                  <Input
                    placeholder="Wert"
                    value={filter.value}
                    onChange={(e) => {
                      const newFilters = [...report.filters];
                      newFilters[idx].value = e.target.value;
                      setReport({ ...report, filters: newFilters });
                    }}
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      setReport({
                        ...report,
                        filters: report.filters.filter((_, i) => i !== idx)
                      });
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <Button
            onClick={generateReport}
            disabled={generating || report.entities.length === 0}
            className="w-full bg-indigo-600 py-6 text-lg"
          >
            {generating ? 'Generiere...' : '🚀 Report generieren'}
          </Button>
        </div>
      </Card>

      {/* Results */}
      {data.length > 0 && (
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold">Ergebnisse ({data.length})</h4>
              <MultiFormatExport data={data} title={report.title} />
            </div>
            <div className="max-h-96 overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-2">Typ</th>
                    <th className="text-left p-2">Titel</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Datum</th>
                  </tr>
                </thead>
                <tbody>
                  {data.slice(0, 50).map((item, idx) => (
                    <tr key={idx} className="border-t">
                      <td className="p-2">{item._entity}</td>
                      <td className="p-2">{item.title || item.name || '-'}</td>
                      <td className="p-2">{item.status || '-'}</td>
                      <td className="p-2">{item.created_date?.split('T')[0] || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}