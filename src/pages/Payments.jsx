import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { CreditCard, Building2, Banknote, CheckCircle, XCircle, Clock, FileText, Eye } from 'lucide-react';

export default function Payments() {
    const [statusFilter, setStatusFilter] = useState('all');

    const { data: payments = [], isLoading } = useQuery({
        queryKey: ['payments'],
        queryFn: () => base44.entities.Payment.list('-created_date')
    });

    const { data: invoices = [] } = useQuery({
        queryKey: ['invoices'],
        queryFn: () => base44.entities.Invoice.list()
    });

    const { data: clients = [] } = useQuery({
        queryKey: ['clients'],
        queryFn: () => base44.entities.Client.list()
    });

    const getInvoice = (invoiceId) => invoices.find(inv => inv.id === invoiceId);
    const getClient = (clientId) => clients.find(c => c.id === clientId);

    const filteredPayments = statusFilter === 'all' 
        ? payments 
        : payments.filter(p => p.status === statusFilter);

    const statusConfig = {
        pending: { label: 'Ausstehend', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
        processing: { label: 'In Bearbeitung', color: 'bg-blue-100 text-blue-700', icon: Clock },
        completed: { label: 'Abgeschlossen', color: 'bg-green-100 text-green-700', icon: CheckCircle },
        failed: { label: 'Fehlgeschlagen', color: 'bg-red-100 text-red-700', icon: XCircle },
        refunded: { label: 'Erstattet', color: 'bg-gray-100 text-gray-700', icon: XCircle },
        cancelled: { label: 'Storniert', color: 'bg-gray-100 text-gray-700', icon: XCircle }
    };

    const methodConfig = {
        stripe_card: { label: 'Kreditkarte', icon: CreditCard, color: 'text-blue-600' },
        sepa_debit: { label: 'SEPA-Lastschrift', icon: Building2, color: 'text-green-600' },
        bank_transfer: { label: 'Überweisung', icon: Banknote, color: 'text-purple-600' },
        cash: { label: 'Bar', icon: Banknote, color: 'text-orange-600' }
    };

    const totalRevenue = payments
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + (p.amount || 0), 0);

    const pendingAmount = payments
        .filter(p => p.status === 'pending' || p.status === 'processing')
        .reduce((sum, p) => sum + (p.amount || 0), 0);

    return (
        <AuthGuard>
            <FeatureGate requiredTier="starter" featureName="Zahlungsmanagement">
                <div className="min-h-screen bg-gray-50 p-6">
                    <div className="max-w-7xl mx-auto space-y-6">
                    <div className="flex items-center justify-between">
                        <h1 className="text-3xl font-bold text-gray-900">Zahlungen</h1>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600">Eingegangen</p>
                                        <p className="text-2xl font-bold text-green-600">{totalRevenue.toFixed(2)} €</p>
                                    </div>
                                    <CheckCircle className="w-8 h-8 text-green-600" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600">In Bearbeitung</p>
                                        <p className="text-2xl font-bold text-orange-600">{pendingAmount.toFixed(2)} €</p>
                                    </div>
                                    <Clock className="w-8 h-8 text-orange-600" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600">Transaktionen</p>
                                        <p className="text-2xl font-bold text-gray-900">{payments.length}</p>
                                    </div>
                                    <FileText className="w-8 h-8 text-gray-600" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Filter */}
                    <div className="flex gap-2">
                        {['all', 'completed', 'pending', 'processing', 'failed'].map(status => (
                            <Button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                variant={statusFilter === status ? 'default' : 'outline'}
                                size="sm"
                            >
                                {status === 'all' ? 'Alle' : statusConfig[status].label}
                            </Button>
                        ))}
                    </div>

                    {/* Payment List */}
                    <div className="space-y-3">
                        {filteredPayments.map(payment => {
                            const invoice = getInvoice(payment.invoice_id);
                            const client = getClient(payment.client_id);
                            const StatusIcon = statusConfig[payment.status]?.icon || Clock;
                            const MethodIcon = methodConfig[payment.payment_method]?.icon || CreditCard;

                            return (
                                <Card key={payment.id} className="hover:shadow-md transition">
                                    <CardContent className="p-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <div className={`p-2 rounded-lg bg-gray-50`}>
                                                        <MethodIcon className={`w-5 h-5 ${methodConfig[payment.payment_method]?.color}`} />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-semibold text-lg text-gray-900">
                                                            {methodConfig[payment.payment_method]?.label}
                                                        </h3>
                                                        <p className="text-sm text-gray-600">
                                                            Rechnung {invoice?.invoice_number} • {client?.name}
                                                        </p>
                                                    </div>
                                                    <Badge className={statusConfig[payment.status]?.color}>
                                                        <StatusIcon className="w-3 h-3 mr-1" />
                                                        {statusConfig[payment.status]?.label}
                                                    </Badge>
                                                </div>
                                                <div className="flex gap-4 text-sm text-gray-600">
                                                    <span>
                                                        Erstellt: {format(new Date(payment.created_date), 'dd.MM.yyyy HH:mm', { locale: de })}
                                                    </span>
                                                    {payment.paid_at && (
                                                        <span>
                                                            Bezahlt: {format(new Date(payment.paid_at), 'dd.MM.yyyy HH:mm', { locale: de })}
                                                        </span>
                                                    )}
                                                </div>
                                                {payment.failure_reason && (
                                                    <p className="text-sm text-red-600 mt-2">
                                                        ⚠️ {payment.failure_reason}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-bold text-gray-900">
                                                    {payment.amount.toFixed(2)} €
                                                </p>
                                                <Link to={createPageUrl('InvoiceDetail') + `?id=${payment.invoice_id}`}>
                                                    <Button size="sm" variant="outline" className="mt-2">
                                                        <Eye className="w-4 h-4 mr-2" />
                                                        Rechnung
                                                    </Button>
                                                </Link>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>

                    {filteredPayments.length === 0 && (
                        <Card>
                            <CardContent className="p-12 text-center">
                                <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                    Noch keine Zahlungen
                                </h3>
                                <p className="text-gray-600">
                                    Zahlungen werden hier angezeigt, sobald Kunden Rechnungen bezahlen.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                    </div>
                </div>
            </FeatureGate>
        </AuthGuard>
    );
}