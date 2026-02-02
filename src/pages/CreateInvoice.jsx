import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Save, Send, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import TimeEntrySelector from '../components/invoices/TimeEntrySelector';
import InvoiceSendDialog from '../components/invoices/InvoiceSendDialog';
import ReceiptSelector from '../components/invoices/ReceiptSelector';

export default function CreateInvoice() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedClientId, setSelectedClientId] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState('');
  const [taxRate, setTaxRate] = useState(19);
  const [selectedTimeEntries, setSelectedTimeEntries] = useState([]);
  const [selectedReceipts, setSelectedReceipts] = useState([]);
  const [manualLines, setManualLines] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [createdInvoice, setCreatedInvoice] = useState(null);
  const [showSendDialog, setShowSendDialog] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: timeEntries = [] } = useQuery({
    queryKey: ['timeEntries'],
    queryFn: () => base44.entities.TimeEntry.list('-created_date', 1000),
    enabled: !!selectedClientId
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list()
  });

  const { data: templates = [] } = useQuery({
    queryKey: ['invoiceTemplates'],
    queryFn: () => base44.entities.InvoiceTemplate.list()
  });

  const { data: receipts = [] } = useQuery({
    queryKey: ['expenseReceipts'],
    queryFn: () => base44.entities.ExpenseReceipt.list()
  });

  const createInvoiceMutation = useMutation({
    mutationFn: async (invoiceData) => {
      const invoice = await base44.entities.Invoice.create(invoiceData);
      return invoice;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success('Rechnung erfolgreich erstellt');
      navigate(createPageUrl('Invoices'));
    }
  });

  const createLineItemMutation = useMutation({
    mutationFn: (lineItem) => base44.entities.InvoiceLineItem.create(lineItem),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoiceLineItems'] });
    }
  });

  const selectedClient = clients.find(c => c.id === selectedClientId);

  const unbilledTimeEntries = timeEntries.filter(entry => {
    // Filter nur Einträge ohne Rechnung
    return true; // In Produktion: Prüfen ob entry bereits in Rechnung
  });

  const handleAddManualLine = () => {
    setManualLines([
      ...manualLines,
      { description: '', quantity: 1, unit_price: selectedClient?.hourly_rate || 0 }
    ]);
  };

  const handleRemoveManualLine = (index) => {
    setManualLines(manualLines.filter((_, i) => i !== index));
  };

  const handleManualLineChange = (index, field, value) => {
    const updated = [...manualLines];
    updated[index][field] = value;
    setManualLines(updated);
  };

  const calculateTotals = () => {
    let subtotal = 0;

    // Zeiteinträge
    selectedTimeEntries.forEach(entryId => {
      const entry = timeEntries.find(e => e.id === entryId);
      if (entry) {
        const hours = entry.duration_minutes / 60;
        const rate = selectedClient?.hourly_rate || 0;
        subtotal += hours * rate;
      }
    });

    // Belege
    selectedReceipts.forEach(receiptId => {
      const receipt = receipts.find(r => r.id === receiptId);
      if (receipt) {
        subtotal += receipt.amount;
      }
    });

    // Manuelle Positionen
    manualLines.forEach(line => {
      subtotal += (line.quantity || 0) * (line.unit_price || 0);
    });

    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount;

    return { subtotal, taxAmount, total };
  };

  const handleCreateInvoice = async (status = 'draft', sendEmail = false) => {
    if (!selectedClientId) {
      toast.error('Bitte wählen Sie einen Kunden aus');
      return;
    }

    const { subtotal, taxAmount, total } = calculateTotals();

    if (subtotal === 0) {
      toast.error('Bitte fügen Sie mindestens eine Position hinzu');
      return;
    }

    setIsCreating(true);
    try {
      // Rechnung erstellen
      const invoiceNumber = `INV-${new Date().getFullYear()}-${(invoices.length + 1).toString().padStart(4, '0')}`;
      
      const invoiceData = {
        invoice_number: invoiceNumber,
        client_id: selectedClientId,
        invoice_date: invoiceDate,
        due_date: dueDate,
        status,
        subtotal,
        tax_rate: taxRate,
        tax_amount: taxAmount,
        total_amount: total,
        notes,
        template_id: selectedTemplateId || undefined
      };

      const invoice = await createInvoiceMutation.mutateAsync(invoiceData);

      // Positionen aus Zeiteinträgen erstellen
      for (const entryId of selectedTimeEntries) {
        const entry = timeEntries.find(e => e.id === entryId);
        if (entry) {
          const hours = entry.duration_minutes / 60;
          const rate = selectedClient?.hourly_rate || 0;
          await createLineItemMutation.mutateAsync({
            invoice_id: invoice.id,
            description: entry.description || 'Arbeitszeit',
            quantity: hours,
            unit_price: rate,
            total: hours * rate,
            time_entry_ids: [entryId],
            date: entry.start_time.split('T')[0]
          });
        }
      }

      // Positionen aus Belegen erstellen
      for (const receiptId of selectedReceipts) {
        const receipt = receipts.find(r => r.id === receiptId);
        if (receipt) {
          await createLineItemMutation.mutateAsync({
            invoice_id: invoice.id,
            description: receipt.description,
            quantity: 1,
            unit_price: receipt.amount,
            total: receipt.amount,
            date: receipt.date
          });

          // Beleg als verrechnet markieren
          await base44.entities.ExpenseReceipt.update(receiptId, {
            status: 'invoiced',
            invoice_id: invoice.id
          });
        }
      }

      // Manuelle Positionen erstellen
      for (const line of manualLines) {
        await createLineItemMutation.mutateAsync({
          invoice_id: invoice.id,
          description: line.description,
          quantity: line.quantity,
          unit_price: line.unit_price,
          total: line.quantity * line.unit_price,
          date: invoiceDate
        });
      }

      if (sendEmail) {
        setCreatedInvoice(invoice);
        setShowSendDialog(true);
      } else {
        navigate(createPageUrl('Invoices'));
      }
    } finally {
      setIsCreating(false);
    }
  };

  const { subtotal, taxAmount, total } = calculateTotals();

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Rechnungserstellung">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Neue Rechnung erstellen</h1>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Rechnungsinformationen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Kunde *</label>
                  <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Kunde auswählen..." />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map(client => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Stundensatz (EUR)</label>
                  <Input
                    type="number"
                    value={selectedClient?.hourly_rate || 0}
                    disabled
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Rechnungsdatum</label>
                  <Input
                    type="date"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Fälligkeitsdatum</label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Steuersatz (%)</label>
                  <Input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium">Rechnungsvorlage (optional)</label>
                  <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Standard oder Vorlage wählen..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>Standard (ohne Vorlage)</SelectItem>
                      {templates.map(template => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Notizen / Zahlungshinweise</label>
                <Textarea
                  placeholder="z.B. Zahlungsziel 14 Tage..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-20"
                />
              </div>
            </CardContent>
          </Card>

          {selectedClientId && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Zeiteinträge auswählen</CardTitle>
                </CardHeader>
                <CardContent>
                  <TimeEntrySelector
                    timeEntries={unbilledTimeEntries}
                    selectedEntries={selectedTimeEntries}
                    onSelectionChange={setSelectedTimeEntries}
                    hourlyRate={selectedClient?.hourly_rate || 0}
                    clientId={selectedClientId}
                  />
                </CardContent>
              </Card>

              {selectedClientId && (
                <Card>
                  <CardHeader>
                    <CardTitle>Kostenbelegte auswählen</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ReceiptSelector
                      receipts={receipts}
                      selectedReceipts={selectedReceipts}
                      onSelectionChange={setSelectedReceipts}
                      filterByStatus="verified"
                    />
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Manuelle Positionen</CardTitle>
                    <Button onClick={handleAddManualLine} size="sm" variant="outline">
                      <Plus className="w-4 h-4 mr-2" />
                      Position hinzufügen
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {manualLines.length === 0 ? (
                    <p className="text-gray-600 text-center py-4">Keine manuellen Positionen</p>
                  ) : (
                    <div className="space-y-3">
                      {manualLines.map((line, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 items-end">
                          <div className="col-span-5">
                            <label className="text-xs">Beschreibung</label>
                            <Input
                              placeholder="Leistung..."
                              value={line.description}
                              onChange={(e) => handleManualLineChange(index, 'description', e.target.value)}
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="text-xs">Menge</label>
                            <Input
                              type="number"
                              value={line.quantity}
                              onChange={(e) => handleManualLineChange(index, 'quantity', parseFloat(e.target.value) || 0)}
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="text-xs">Preis (€)</label>
                            <Input
                              type="number"
                              value={line.unit_price}
                              onChange={(e) => handleManualLineChange(index, 'unit_price', parseFloat(e.target.value) || 0)}
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="text-xs">Gesamt</label>
                            <Input
                              value={(line.quantity * line.unit_price).toFixed(2)}
                              disabled
                            />
                          </div>
                          <div className="col-span-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveManualLine(index)}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Zusammenfassung</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-lg">
                      <span>Zwischensumme (netto):</span>
                      <span className="font-semibold">{subtotal.toFixed(2)} €</span>
                    </div>
                    <div className="flex justify-between text-lg">
                      <span>MwSt. ({taxRate}%):</span>
                      <span className="font-semibold">{taxAmount.toFixed(2)} €</span>
                    </div>
                    <div className="flex justify-between text-2xl font-bold pt-2 border-t">
                      <span>Gesamtbetrag (brutto):</span>
                      <span className="text-blue-600">{total.toFixed(2)} €</span>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-6">
                    <Button 
                      onClick={() => handleCreateInvoice('draft')}
                      variant="outline"
                      className="flex-1"
                      disabled={isCreating}
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Als Entwurf speichern
                    </Button>
                    <Button 
                      onClick={() => handleCreateInvoice('sent', true)}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      disabled={isCreating}
                    >
                      {isCreating ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Wird erstellt...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Erstellen & Versenden
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
            )}

            {createdInvoice && (
             <InvoiceSendDialog
               invoice={createdInvoice}
               client={selectedClient}
               open={showSendDialog}
               onOpenChange={(open) => {
                 setShowSendDialog(open);
                 if (!open) {
                   navigate(createPageUrl('Invoices'));
                 }
               }}
               onSuccess={() => navigate(createPageUrl('Invoices'))}
             />
            )}
            </div>
            </div>
            </FeatureGate>
            </AuthGuard>
            );
            }