import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Download, Trash2, Eye, Filter, DollarSign, Search } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';
import ReceiptUploader from '../components/expenses/ReceiptUploader';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function ExpenseReceipts() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [receiptToDelete, setReceiptToDelete] = useState(null);

  const { data: receipts = [] } = useQuery({
    queryKey: ['expenseReceipts'],
    queryFn: () => base44.entities.ExpenseReceipt.list('-date')
  });

  const deleteReceiptMutation = useMutation({
    mutationFn: (id) => base44.entities.ExpenseReceipt.delete(id),
    onSuccess: () => {
      toast.success('Beleg gelöscht');
      queryClient.invalidateQueries({ queryKey: ['expenseReceipts'] });
      setReceiptToDelete(null);
    },
    onError: (error) => {
      toast.error('Fehler beim Löschen: ' + error.message);
    }
  });

  const filteredReceipts = useMemo(() => {
    return receipts.filter(receipt => {
      const matchesSearch = receipt.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           receipt.unit_number?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || receipt.status === statusFilter;
      const matchesCategory = categoryFilter === 'all' || receipt.category === categoryFilter;
      
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [receipts, searchTerm, statusFilter, categoryFilter]);

  const stats = useMemo(() => {
    return {
      total: receipts.length,
      totalAmount: receipts.reduce((sum, r) => sum + (r.amount || 0), 0),
      pending: receipts.filter(r => r.status === 'pending').length,
      verified: receipts.filter(r => r.status === 'verified').length,
      invoiced: receipts.filter(r => r.status === 'invoiced').length
    };
  }, [receipts]);

  const statusConfig = {
    pending: { label: 'Ausstehend', color: 'bg-yellow-100 text-yellow-800' },
    verified: { label: 'Geprüft', color: 'bg-green-100 text-green-800' },
    invoiced: { label: 'Verrechnet', color: 'bg-blue-100 text-blue-800' },
    rejected: { label: 'Abgelehnt', color: 'bg-red-100 text-red-800' }
  };

  const categoryLabels = {
    material: 'Material',
    labor: 'Arbeit',
    equipment: 'Geräte',
    other: 'Sonstige'
  };

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Kostenbelegverwaltung">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Kostenbelegverwaltung</h1>
          </div>

          {/* Statistiken */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Gesamt Belege</p>
                <p className="text-2xl font-bold mt-1">{stats.total}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Gesamtbetrag</p>
                <div className="flex items-center gap-1 mt-1">
                  <DollarSign className="w-5 h-5 text-blue-600" />
                  <p className="text-2xl font-bold">{stats.totalAmount.toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-yellow-600">Ausstehend</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">{stats.pending}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-green-600">Verrechnet</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{stats.invoiced}</p>
              </CardContent>
            </Card>
          </div>

          {/* Upload und Filter */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Upload */}
            <div className="lg:col-span-2">
              <ReceiptUploader
                onSuccess={() => {
                  queryClient.invalidateQueries({ queryKey: ['expenseReceipts'] });
                }}
              />
            </div>

            {/* Filter */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Filter</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Status</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Alle</SelectItem>
                      <SelectItem value="pending">Ausstehend</SelectItem>
                      <SelectItem value="verified">Geprüft</SelectItem>
                      <SelectItem value="invoiced">Verrechnet</SelectItem>
                      <SelectItem value="rejected">Abgelehnt</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Kostenart</label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Alle</SelectItem>
                      <SelectItem value="material">Material</SelectItem>
                      <SelectItem value="labor">Arbeit</SelectItem>
                      <SelectItem value="equipment">Geräte</SelectItem>
                      <SelectItem value="other">Sonstige</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Suchleiste */}
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Nach Beschreibung oder WE/Fläche suchen..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Liste */}
          <div className="space-y-3">
            {filteredReceipts.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Keine Belege</h3>
                  <p className="text-gray-600">
                    {receipts.length === 0 
                      ? 'Noch keine Kostenbel(ege vorhanden. Laden Sie einen Beleg oben hoch.'
                      : 'Keine Belege matching den Filterkriterien'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredReceipts.map(receipt => (
                <Card key={receipt.id} className="hover:shadow-md transition">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
                          <h3 className="font-semibold text-gray-900 flex-1">{receipt.description}</h3>
                          <Badge className={statusConfig[receipt.status]?.color}>
                            {statusConfig[receipt.status]?.label}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm text-gray-600 mt-3">
                          <div>
                            <p className="text-xs text-gray-500">Betrag</p>
                            <p className="font-semibold text-gray-900">{receipt.amount.toFixed(2)} €</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Datum</p>
                            <p className="font-medium">
                              {format(new Date(receipt.date), 'dd.MM.yyyy', { locale: de })}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Kostenart</p>
                            <p className="font-medium">{categoryLabels[receipt.category]}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">WE / Fläche</p>
                            <p className="font-medium">{receipt.unit_number || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Datei</p>
                            <p className="font-medium text-blue-600 truncate">{receipt.file_name}</p>
                          </div>
                        </div>

                        {receipt.notes && (
                          <p className="text-xs text-gray-600 mt-2">Notiz: {receipt.notes}</p>
                        )}
                      </div>

                      {/* Aktionen */}
                      <div className="flex gap-2 ml-4">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => window.open(receipt.file_url, '_blank')}
                          title="Beleg anschauen"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = receipt.file_url;
                            link.download = receipt.file_name;
                            link.click();
                          }}
                          title="Beleg herunterladen"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setReceiptToDelete(receipt)}
                          title="Beleg löschen"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Delete Dialog */}
      <AlertDialog open={!!receiptToDelete} onOpenChange={(open) => !open && setReceiptToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Beleg löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Dieser Vorgang kann nicht rückgängig gemacht werden. Der Beleg "{receiptToDelete?.description}" wird gelöscht.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex justify-end gap-2">
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => receiptToDelete && deleteReceiptMutation.mutate(receiptToDelete.id)}
              className="bg-red-600 hover:bg-red-700"
            >
              Löschen
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
      </FeatureGate>
    </AuthGuard>
  );
}