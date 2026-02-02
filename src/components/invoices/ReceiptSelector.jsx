import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { ChevronDown, ChevronUp, Check, Eye } from 'lucide-react';

export default function ReceiptSelector({ 
  receipts, 
  selectedReceipts, 
  onSelectionChange,
  filterByStatus = 'verified'
}) {
  const [groupBy, setGroupBy] = useState('unit'); // 'unit' oder 'category'
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedGroups, setExpandedGroups] = useState({});

  const filteredReceipts = useMemo(() => {
    return receipts.filter(receipt => {
      const matchesStatus = !filterByStatus || receipt.status === filterByStatus;
      const matchesSearch = receipt.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           receipt.unit_number?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [receipts, searchTerm, filterByStatus]);

  const groupedReceipts = useMemo(() => {
    const groups = {};
    
    filteredReceipts.forEach(receipt => {
      let groupKey;
      if (groupBy === 'unit') {
        groupKey = receipt.unit_number || 'Ohne WE/Fläche';
      } else {
        const categoryLabels = {
          material: 'Material',
          labor: 'Arbeit',
          equipment: 'Geräte',
          other: 'Sonstige'
        };
        groupKey = categoryLabels[receipt.category] || receipt.category;
      }

      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(receipt);
    });

    return groups;
  }, [filteredReceipts, groupBy]);

  const toggleGroup = (groupKey) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupKey]: !prev[groupKey]
    }));
  };

  const selectAllInGroup = (groupKey, checked) => {
    const groupReceipts = groupedReceipts[groupKey];
    if (checked) {
      const newSelection = [...selectedReceipts, ...groupReceipts.filter(r => !selectedReceipts.includes(r.id)).map(r => r.id)];
      onSelectionChange(newSelection);
    } else {
      const newSelection = selectedReceipts.filter(id => !groupReceipts.map(r => r.id).includes(id));
      onSelectionChange(newSelection);
    }
  };

  const groupTotals = useMemo(() => {
    const totals = {};
    Object.keys(groupedReceipts).forEach(groupKey => {
      const groupReceipts = groupedReceipts[groupKey];
      const amount = groupReceipts.reduce((sum, r) => sum + (r.amount || 0), 0);
      totals[groupKey] = amount;
    });
    return totals;
  }, [groupedReceipts]);

  const selectedTotal = useMemo(() => {
    return filteredReceipts
      .filter(r => selectedReceipts.includes(r.id))
      .reduce((sum, r) => sum + (r.amount || 0), 0);
  }, [filteredReceipts, selectedReceipts]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Nach Beschreibung suchen..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <Select value={groupBy} onValueChange={setGroupBy}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="unit">Nach WE/Fläche</SelectItem>
            <SelectItem value="category">Nach Kostenart</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {Object.keys(groupedReceipts).length === 0 ? (
        <Card className="p-6 text-center text-gray-600">
          Keine geprüften Belege vorhanden
        </Card>
      ) : (
        <>
          <div className="space-y-2">
            {Object.entries(groupedReceipts).map(([groupKey, receiptsInGroup]) => {
              const isExpanded = expandedGroups[groupKey] !== false;
              const groupTotal = groupTotals[groupKey];
              const allSelected = receiptsInGroup.every(r => selectedReceipts.includes(r.id));
              const someSelected = receiptsInGroup.some(r => selectedReceipts.includes(r.id));

              return (
                <div key={groupKey}>
                  <button
                    onClick={() => toggleGroup(groupKey)}
                    className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <Checkbox
                        checked={allSelected}
                        indeterminate={someSelected && !allSelected}
                        onCheckedChange={(checked) => selectAllInGroup(groupKey, checked)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div className="text-left flex-1">
                        <p className="font-medium text-gray-900">{groupKey}</p>
                        <p className="text-xs text-gray-600">
                          {receiptsInGroup.length} Belege
                        </p>
                      </div>
                    </div>
                    <div className="text-right mr-3">
                      <p className="font-semibold text-gray-900">{groupTotal.toFixed(2)} €</p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-gray-600" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-600" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="ml-4 mt-1 space-y-1 border-l-2 border-gray-200 pl-4">
                      {receiptsInGroup.map(receipt => {
                        const isSelected = selectedReceipts.includes(receipt.id);

                        return (
                          <div
                            key={receipt.id}
                            className={`flex items-center gap-3 p-2 rounded transition cursor-pointer ${
                              isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
                            }`}
                            onClick={() => {
                              if (isSelected) {
                                onSelectionChange(selectedReceipts.filter(id => id !== receipt.id));
                              } else {
                                onSelectionChange([...selectedReceipts, receipt.id]);
                              }
                            }}
                          >
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => {}}
                            />
                            <div className="flex-1 text-sm">
                              <p className="font-medium">{receipt.description}</p>
                              <p className="text-xs text-gray-600">
                                {format(new Date(receipt.date), 'dd.MM.yyyy', { locale: de })}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">{receipt.amount.toFixed(2)} €</p>
                            </div>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="w-6 h-6"
                              onClick={(e) => {
                                e.stopPropagation();
                                window.open(receipt.file_url, '_blank');
                              }}
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                            {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Gesamt */}
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600">Ausgewählte Belege</p>
            <p className="text-xl font-bold text-blue-600 mt-1">{selectedTotal.toFixed(2)} €</p>
          </div>
        </>
      )}
    </div>
  );
}