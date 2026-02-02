import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Mail, 
  AlertTriangle, 
  Check, 
  X, 
  Search, 
  Eye,
  Download,
  Clock,
  Loader2
} from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function PaymentReminders() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [selectedReminder, setSelectedReminder] = useState(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  const { data: reminders = [] } = useQuery({
    queryKey: ['paymentReminders'],
    queryFn: () => base44.entities.PaymentReminder.list('-sent_date')
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list()
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const checkOverduesMutation = useMutation({
    mutationFn: () => base44.asServiceRole.functions.invoke('checkOverdueInvoices'),
    onSuccess: (response) => {
      toast.success(`${response.data.createdReminders} Mahnungen erstellt`);
      // Refresh reminders
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    },
    onError: (error) => {
      toast.error('Fehler beim Prüfen: ' + error.message);
    }
  });

  const filteredReminders = useMemo(() => {
    return reminders.filter(reminder => {
      const matchesSearch = reminder.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           reminder.recipient_email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || reminder.status === statusFilter;
      const matchesLevel = levelFilter === 'all' || reminder.reminder_level === parseInt(levelFilter);
      
      return matchesSearch && matchesStatus && matchesLevel;
    });
  }, [reminders, searchTerm, statusFilter, levelFilter]);

  const stats = useMemo(() => {
    return {
      total: reminders.length,
      sent: reminders.filter(r => r.status === 'sent').length,
      failed: reminders.filter(r => r.status === 'failed').length,
      pending: reminders.filter(r => r.status === 'pending').length
    };
  }, [reminders]);

  const statusConfig = {
    sent: { label: 'Versendet', color: 'bg-green-100 text-green-800', icon: Check },
    failed: { label: 'Fehlgeschlagen', color: 'bg-red-100 text-red-800', icon: X },
    pending: { label: 'Ausstehend', color: 'bg-yellow-100 text-yellow-800', icon: Clock }
  };

  const levelLabels = {
    1: '1. Mahnung',
    2: '2. Mahnung',
    3: 'Letzte Mahnung'
  };

  const getInvoice = (invoiceId) => invoices.find(i => i.id === invoiceId);
  const getClient = (clientId) => clients.find(c => c.id === clientId);

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Zahlungserinnerungen">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Zahlungserinnerungen</h1>
            <Button 
              onClick={() => checkOverduesMutation.mutate()}
              disabled={checkOverduesMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {checkOverduesMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Wird geprüft...
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5 mr-2" />
                  Überfällig prüfen
                </>
              )}
            </Button>
          </div>

          {/* Statistiken */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Gesamt</p>
                <p className="text-2xl font-bold mt-1">{stats.total}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-green-600">Versendet</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{stats.sent}</p>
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
                <p className="text-sm text-red-600">Fehlgeschlagen</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{stats.failed}</p>
              </CardContent>
            </Card>
          </div>

          {/* Filter */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-2 flex-wrap">
                <div className="flex-1 min-w-64">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Nach Betreff oder E-Mail suchen..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Status</SelectItem>
                    <SelectItem value="sent">Versendet</SelectItem>
                    <SelectItem value="pending">Ausstehend</SelectItem>
                    <SelectItem value="failed">Fehlgeschlagen</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={levelFilter} onValueChange={setLevelFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Stufen</SelectItem>
                    <SelectItem value="1">1. Mahnung</SelectItem>
                    <SelectItem value="2">2. Mahnung</SelectItem>
                    <SelectItem value="3">Letzte Mahnung</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Liste */}
          <div className="space-y-3">
            {filteredReminders.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Keine Mahnungen</h3>
                  <p className="text-gray-600">
                    {reminders.length === 0 
                      ? 'Noch keine Mahnungen vorhanden. Klicken Sie auf "Überfällig prüfen" um neue Mahnungen zu generieren.'
                      : 'Keine Mahnungen matching den Filterkriterien'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredReminders.map(reminder => {
                const invoice = getInvoice(reminder.invoice_id);
                const client = getClient(reminder.client_id);
                const StatusIcon = statusConfig[reminder.status]?.icon;

                return (
                  <Card key={reminder.id} className="hover:shadow-md transition">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-gray-900">{reminder.subject}</h3>
                            <Badge className={statusConfig[reminder.status]?.color}>
                              {statusConfig[reminder.status]?.label}
                            </Badge>
                            <Badge className="bg-gray-100 text-gray-800">
                              {levelLabels[reminder.reminder_level]}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                            <div>
                              <p className="text-xs text-gray-500">Empfänger</p>
                              <p>{reminder.recipient_email}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Rechnung</p>
                              <p className="font-medium">{invoice?.invoice_number || 'N/A'}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Kunde</p>
                              <p>{client?.name || 'N/A'}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Versendet</p>
                              <p>
                                {format(new Date(reminder.sent_date), 'dd.MM.yyyy', { locale: de })}
                              </p>
                            </div>
                          </div>
                          {reminder.days_overdue && (
                            <p className="text-xs text-orange-600 mt-2">
                              {reminder.days_overdue} Tage überfällig
                            </p>
                          )}
                          {reminder.error_message && (
                            <p className="text-xs text-red-600 mt-2">
                              Fehler: {reminder.error_message}
                            </p>
                          )}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedReminder(reminder);
                            setShowDetailDialog(true);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Mahnungsdetails</DialogTitle>
            <DialogDescription>
              {selectedReminder?.subject}
            </DialogDescription>
          </DialogHeader>

          {selectedReminder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Status</p>
                  <Badge className={statusConfig[selectedReminder.status]?.color}>
                    {statusConfig[selectedReminder.status]?.label}
                  </Badge>
                </div>
                <div>
                  <p className="text-gray-600">Mahnstufe</p>
                  <p className="font-medium">{levelLabels[selectedReminder.reminder_level]}</p>
                </div>
                <div>
                  <p className="text-gray-600">Empfänger</p>
                  <p className="font-medium">{selectedReminder.recipient_email}</p>
                </div>
                <div>
                  <p className="text-gray-600">Versendet</p>
                  <p className="font-medium">
                    {format(new Date(selectedReminder.sent_date), 'dd.MM.yyyy HH:mm', { locale: de })}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold mb-2">E-Mail Nachricht:</p>
                <div className="bg-gray-50 p-3 rounded text-sm text-gray-700 whitespace-pre-wrap max-h-64 overflow-y-auto">
                  {selectedReminder.message}
                </div>
              </div>

              {selectedReminder.error_message && (
                <div className="bg-red-50 border border-red-200 rounded p-3">
                  <p className="text-sm font-semibold text-red-800">Fehler:</p>
                  <p className="text-sm text-red-700">{selectedReminder.error_message}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
      </FeatureGate>
    </AuthGuard>
  );
}