import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle, CreditCard, Building2, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import StripeCardPayment from '../components/payments/StripeCardPayment';
import StripeSepaPayment from '../components/payments/StripeSepaPayment';
import BankTransferInfo from '../components/payments/BankTransferInfo';

export default function PayInvoice() {
    const [stripePromise, setStripePromise] = useState(null);
    const [selectedMethod, setSelectedMethod] = useState('card');
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    // Rechnung über Token laden
    const { data: invoice, isLoading } = useQuery({
        queryKey: ['publicInvoice', token],
        queryFn: async () => {
            const invoices = await base44.asServiceRole.entities.Invoice.filter({ 
                payment_link_token: token 
            });
            if (invoices.length === 0) throw new Error('Rechnung nicht gefunden');
            return invoices[0];
        },
        enabled: !!token,
        retry: false
    });

    const { data: client } = useQuery({
        queryKey: ['publicClient', invoice?.client_id],
        queryFn: () => base44.asServiceRole.entities.Client.get(invoice.client_id),
        enabled: !!invoice?.client_id
    });

    const { data: lineItems = [] } = useQuery({
        queryKey: ['publicLineItems', invoice?.id],
        queryFn: () => base44.asServiceRole.entities.InvoiceLineItem.filter({ 
            invoice_id: invoice.id 
        }),
        enabled: !!invoice?.id
    });

    const { data: template } = useQuery({
        queryKey: ['publicTemplate', invoice?.template_id],
        queryFn: async () => {
            if (invoice.template_id) {
                return base44.asServiceRole.entities.InvoiceTemplate.get(invoice.template_id);
            }
            const templates = await base44.asServiceRole.entities.InvoiceTemplate.filter({ 
                is_default: true 
            });
            return templates[0];
        },
        enabled: !!invoice
    });

    // Stripe Publishable Key laden und initialisieren
    useEffect(() => {
        const initStripe = async () => {
            try {
                const response = await base44.functions.invoke('createPaymentIntent', { 
                    invoiceId: invoice?.id 
                });
                if (response.data.publishableKey) {
                    const stripe = await loadStripe(response.data.publishableKey);
                    setStripePromise(stripe);
                }
            } catch (error) {
                console.error('Stripe initialization failed:', error);
            }
        };

        if (invoice && invoice.status !== 'paid') {
            initStripe();
        }
    }, [invoice]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
                    <p className="text-gray-600">Rechnung wird geladen...</p>
                </div>
            </div>
        );
    }

    if (!invoice || !token) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                <Card className="max-w-md w-full">
                    <CardContent className="p-8 text-center">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-3xl">❌</span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Rechnung nicht gefunden</h2>
                        <p className="text-gray-600">
                            Der Zahlungslink ist ungültig oder abgelaufen.
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Prüfen ob bereits bezahlt
    if (invoice.status === 'paid') {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                <Card className="max-w-md w-full">
                    <CardContent className="p-8 text-center">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle className="w-8 h-8 text-green-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Bereits bezahlt</h2>
                        <p className="text-gray-600 mb-4">
                            Diese Rechnung wurde bereits am {format(new Date(invoice.payment_date), 'dd.MM.yyyy', { locale: de })} bezahlt.
                        </p>
                        <Badge className="bg-green-100 text-green-700">Bezahlt</Badge>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-5xl mx-auto space-y-6">
                {/* Header */}
                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div>
                                <CardTitle className="text-2xl mb-2">
                                    Rechnung {invoice.invoice_number}
                                </CardTitle>
                                <p className="text-gray-600">{client?.name}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-3xl font-bold text-gray-900">
                                    {invoice.total_amount.toFixed(2)} €
                                </p>
                                <p className="text-sm text-gray-600">inkl. {invoice.tax_rate}% MwSt.</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-gray-600">Rechnungsdatum</p>
                                <p className="font-medium">{format(new Date(invoice.invoice_date), 'dd.MM.yyyy', { locale: de })}</p>
                            </div>
                            <div>
                                <p className="text-gray-600">Fällig am</p>
                                <p className="font-medium">{format(new Date(invoice.due_date), 'dd.MM.yyyy', { locale: de })}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Positionen */}
                <Card>
                    <CardHeader>
                        <CardTitle>Rechnungspositionen</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {lineItems.map((item, i) => (
                                <div key={i} className="flex justify-between p-3 bg-gray-50 rounded">
                                    <div>
                                        <p className="font-medium">{item.description}</p>
                                        <p className="text-sm text-gray-600">
                                            {item.quantity} × {item.unit_price.toFixed(2)} €
                                        </p>
                                    </div>
                                    <p className="font-semibold">{item.total.toFixed(2)} €</p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Zwischensumme</span>
                                <span>{invoice.subtotal.toFixed(2)} €</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">MwSt. ({invoice.tax_rate}%)</span>
                                <span>{invoice.tax_amount.toFixed(2)} €</span>
                            </div>
                            <div className="flex justify-between text-lg font-bold">
                                <span>Gesamt</span>
                                <span>{invoice.total_amount.toFixed(2)} €</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Zahlungsmethoden */}
                <Card>
                    <CardHeader>
                        <CardTitle>Zahlungsmethode wählen</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Tabs value={selectedMethod} onValueChange={setSelectedMethod}>
                            <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="card">
                                    <CreditCard className="w-4 h-4 mr-2" />
                                    Kreditkarte
                                </TabsTrigger>
                                <TabsTrigger value="sepa">
                                    <Building2 className="w-4 h-4 mr-2" />
                                    SEPA-Lastschrift
                                </TabsTrigger>
                                <TabsTrigger value="transfer">
                                    Überweisung
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="card" className="mt-6">
                                {stripePromise && (
                                    <Elements stripe={stripePromise}>
                                        <StripeCardPayment invoice={invoice} />
                                    </Elements>
                                )}
                            </TabsContent>

                            <TabsContent value="sepa" className="mt-6">
                                {stripePromise && (
                                    <Elements stripe={stripePromise}>
                                        <StripeSepaPayment invoice={invoice} client={client} />
                                    </Elements>
                                )}
                            </TabsContent>

                            <TabsContent value="transfer" className="mt-6">
                                <BankTransferInfo invoice={invoice} template={template} />
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}