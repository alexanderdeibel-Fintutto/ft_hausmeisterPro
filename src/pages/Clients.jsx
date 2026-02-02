import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit2, Trash2, Mail, Phone, MapPin, FileText, Link2, Search, Eye } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import ClientAccessManager from '../components/invoices/ClientAccessManager';

export default function Clients() {
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    tax_id: '',
    hourly_rate: 0,
    notes: '',
    category: 'Standard',
    is_active: true
  });
  const queryClient = useQueryClient();

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list('-created_date')
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Client.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      resetForm();
      toast.success('Kunde erfolgreich erstellt');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Client.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      resetForm();
      toast.success('Kunde erfolgreich aktualisiert');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Client.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast.success('Kunde erfolgreich gelöscht');
    }
  });

  const resetForm = () => {
    setFormData({
      name: '',
      contact_person: '',
      email: '',
      phone: '',
      address: '',
      tax_id: '',
      hourly_rate: 0,
      notes: '',
      category: 'Standard',
      is_active: true
    });
    setEditingClient(null);
    setShowForm(false);
  };

  const filteredClients = useMemo(() => {
    return clients.filter(client => {
      const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (client.contact_person && client.contact_person.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = categoryFilter === 'all' || client.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' && client.is_active) || (statusFilter === 'inactive' && !client.is_active);
      
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [clients, searchTerm, categoryFilter, statusFilter]);

  const handleSubmit = () => {
    if (!formData.name || !formData.email) {
      toast.error('Name und E-Mail sind Pflichtfelder');
      return;
    }

    if (editingClient) {
      updateMutation.mutate({ id: editingClient.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (client) => {
    setEditingClient(client);
    setFormData({ ...client });
    setShowForm(true);
  };

  const getClientInvoices = (clientId) => {
    return invoices.filter(inv => inv.client_id === clientId);
  };

  const getClientTotalRevenue = (clientId) => {
    const clientInvoices = getClientInvoices(clientId);
    return clientInvoices
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
  };

  return (
    <AuthGuard>
      <FeatureGate requiredTier="starter" featureName="Kundenmanagement">
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Kunden</h1>
            <Button 
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="w-5 h-5 mr-2" />
              Neuer Kunde
            </Button>
          </div>

          {/* Such- und Filterfunktionen */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Nach Name, E-Mail oder Ansprechpartner suchen..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Alle Kategorien</SelectItem>
                      <SelectItem value="Standard">Standard</SelectItem>
                      <SelectItem value="Premium">Premium</SelectItem>
                      <SelectItem value="VIP">VIP</SelectItem>
                      <SelectItem value="Inactive">Inaktiv</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Alle Status</SelectItem>
                      <SelectItem value="active">Aktiv</SelectItem>
                      <SelectItem value="inactive">Inaktiv</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <p className="text-sm text-gray-600">{filteredClients.length} von {clients.length} Kunden</p>
              </div>
            </CardContent>
          </Card>

          {showForm && (
            <Card>
              <CardHeader>
                <CardTitle>{editingClient ? 'Kunde bearbeiten' : 'Neuen Kunden erstellen'}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Name *</label>
                    <Input
                      placeholder="Firmenname oder Person"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Ansprechpartner</label>
                    <Input
                      placeholder="Name des Ansprechpartners"
                      value={formData.contact_person}
                      onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">E-Mail *</label>
                    <Input
                      type="email"
                      placeholder="kunde@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Telefon</label>
                    <Input
                      placeholder="+49 123 456789"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Steuernummer / USt-ID</label>
                    <Input
                      placeholder="DE123456789"
                      value={formData.tax_id}
                      onChange={(e) => setFormData({ ...formData, tax_id: e.target.value })}
                    />
                  </div>
                  <div>
                   <label className="text-sm font-medium">Standard-Stundensatz (EUR)</label>
                   <Input
                     type="number"
                     min="0"
                     step="0.01"
                     value={formData.hourly_rate}
                     onChange={(e) => setFormData({ ...formData, hourly_rate: parseFloat(e.target.value) || 0 })}
                   />
                  </div>
                  <div>
                   <label className="text-sm font-medium">Kategorie</label>
                   <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                     <SelectTrigger>
                       <SelectValue />
                     </SelectTrigger>
                     <SelectContent>
                       <SelectItem value="Standard">Standard</SelectItem>
                       <SelectItem value="Premium">Premium</SelectItem>
                       <SelectItem value="VIP">VIP</SelectItem>
                       <SelectItem value="Inactive">Inaktiv</SelectItem>
                     </SelectContent>
                   </Select>
                  </div>
                  </div>
                <div>
                  <label className="text-sm font-medium">Adresse</label>
                  <Textarea
                    placeholder="Straße, PLZ, Stadt"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="min-h-20"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Notizen</label>
                  <Textarea
                    placeholder="Interne Notizen zum Kunden"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="min-h-20"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
                    {editingClient ? 'Aktualisieren' : 'Erstellen'}
                  </Button>
                  <Button onClick={resetForm} variant="outline">
                    Abbrechen
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClients.map(client => {
              const clientInvoices = getClientInvoices(client.id);
              const totalRevenue = getClientTotalRevenue(client.id);
              const pendingInvoices = clientInvoices.filter(inv => inv.status === 'sent' || inv.status === 'overdue').length;

              return (
                <Card key={client.id} className="hover:shadow-lg transition">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg text-gray-900">{client.name}</h3>
                          {client.category && (
                            <span className={`text-xs px-2 py-1 rounded ${
                              client.category === 'Standard' ? 'bg-gray-100 text-gray-700' :
                              client.category === 'Premium' ? 'bg-blue-100 text-blue-700' :
                              client.category === 'VIP' ? 'bg-purple-100 text-purple-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {client.category}
                            </span>
                          )}
                        </div>
                        {client.contact_person && (
                          <p className="text-sm text-gray-600">{client.contact_person}</p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Link to={createPageUrl('ClientDetail') + `?id=${client.id}`}>
                          <Button size="sm" variant="ghost">
                            <Eye className="w-4 h-4 text-gray-600" />
                          </Button>
                        </Link>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="ghost">
                              <Link2 className="w-4 h-4 text-blue-600" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Kundenportal-Zugang</DialogTitle>
                            </DialogHeader>
                            <ClientAccessManager 
                              clientId={client.id}
                              clientEmail={client.email}
                              clientName={client.name}
                            />
                          </DialogContent>
                        </Dialog>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(client)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            if (confirm('Kunde wirklich löschen?')) {
                              deleteMutation.mutate(client.id);
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      {client.email && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Mail className="w-4 h-4" />
                          <span className="truncate">{client.email}</span>
                        </div>
                      )}
                      {client.phone && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone className="w-4 h-4" />
                          <span>{client.phone}</span>
                        </div>
                      )}
                      {client.address && (
                        <div className="flex items-start gap-2 text-gray-600">
                          <MapPin className="w-4 h-4 mt-0.5" />
                          <span className="text-xs">{client.address}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Stundensatz:</span>
                        <span className="font-semibold">{client.hourly_rate ? `${client.hourly_rate.toFixed(2)} €` : '-'}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Rechnungen:</span>
                        <span className="font-semibold">{clientInvoices.length}</span>
                      </div>
                      {pendingInvoices > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-orange-600">Offen:</span>
                          <span className="font-semibold text-orange-600">{pendingInvoices}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Umsatz:</span>
                        <span className="font-semibold text-green-600">{totalRevenue.toFixed(2)} €</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredClients.length === 0 && !showForm && (
            <Card>
              <CardContent className="p-12 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Noch keine Kunden</h3>
                <p className="text-gray-600 mb-4">Erstellen Sie Ihren ersten Kunden, um Rechnungen zu erstellen.</p>
                <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Ersten Kunden erstellen
                </Button>
              </CardContent>
            </Card>
          )}
          </div>
        </div>
      </FeatureGate>
    </AuthGuard>
  );
}