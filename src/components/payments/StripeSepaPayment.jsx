import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useStripe, useElements } from '@stripe/react-stripe-js';
import { IbanElement } from '@stripe/react-stripe-js';

export default function StripeSepaPayment({ invoice, client }) {
    const stripe = useStripe();
    const elements = useElements();
    const [processing, setProcessing] = useState(false);
    const [succeeded, setSucceeded] = useState(false);
    const [error, setError] = useState(null);
    const [mandateAccepted, setMandateAccepted] = useState(false);
    const [setupIntent, setSetupIntent] = useState(null);

    useEffect(() => {
        const createSetup = async () => {
            try {
                const response = await base44.functions.invoke('createSetupIntent', {
                    clientId: client.id
                });
                setSetupIntent(response.data);
            } catch (error) {
                console.error('Setup Intent failed:', error);
                setError('SEPA-Setup konnte nicht initialisiert werden');
            }
        };

        if (client) {
            createSetup();
        }
    }, [client]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!stripe || !elements || !mandateAccepted) {
            return;
        }

        setProcessing(true);
        setError(null);

        try {
            const ibanElement = elements.getElement(IbanElement);

            // Setup Intent bestätigen
            const { error: setupError, setupIntent: confirmedSetup } = await stripe.confirmSepaDebitSetup(
                setupIntent.clientSecret,
                {
                    payment_method: {
                        sepa_debit: ibanElement,
                        billing_details: {
                            name: client.name,
                            email: client.email
                        }
                    }
                }
            );

            if (setupError) {
                setError(setupError.message);
                toast.error('SEPA-Setup fehlgeschlagen');
                setProcessing(false);
                return;
            }

            // Payment Method ID für spätere Abbuchung
            const paymentMethodId = confirmedSetup.payment_method;

            // Zahlung initiieren
            const paymentResponse = await base44.functions.invoke('chargeSepaPayment', {
                invoiceId: invoice.id,
                paymentMethodId
            });

            if (paymentResponse.data.success) {
                setSucceeded(true);
                toast.success('SEPA-Lastschrift eingerichtet!');
            }
        } catch (err) {
            console.error('SEPA payment error:', err);
            setError('Ein unerwarteter Fehler ist aufgetreten');
        } finally {
            setProcessing(false);
        }
    };

    if (succeeded) {
        return (
            <Card className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">SEPA-Lastschrift eingerichtet!</h3>
                <p className="text-gray-600 mb-4">
                    Die Abbuchung erfolgt in den nächsten Tagen. Sie erhalten eine Benachrichtigung per E-Mail.
                </p>
                <p className="text-sm text-gray-500">
                    Die erste SEPA-Lastschrift kann bis zu 14 Tage dauern.
                </p>
            </Card>
        );
    }

    if (!setupIntent) {
        return (
            <div className="text-center py-8">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
                <p className="text-gray-600">SEPA-Formular wird geladen...</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    IBAN
                </label>
                <div className="border border-gray-300 rounded-md p-3">
                    <IbanElement
                        options={{
                            supportedCountries: ['SEPA'],
                            placeholderCountry: 'DE',
                            style: {
                                base: {
                                    fontSize: '16px',
                                    color: '#1f2937',
                                    '::placeholder': {
                                        color: '#9ca3af'
                                    }
                                }
                            }
                        }}
                    />
                </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">SEPA-Lastschriftmandat</h4>
                <p className="text-sm text-gray-700 mb-3">
                    Ich ermächtige {client?.name}, Zahlungen von meinem Konto mittels SEPA-Lastschrift einzuziehen. 
                    Zugleich weise ich mein Kreditinstitut an, die von {client?.name} auf mein Konto gezogenen 
                    Lastschriften einzulösen.
                </p>
                <p className="text-xs text-gray-600">
                    Hinweis: Ich kann innerhalb von acht Wochen, beginnend mit dem Belastungsdatum, die Erstattung 
                    des belasteten Betrages verlangen. Es gelten dabei die mit meinem Kreditinstitut vereinbarten Bedingungen.
                </p>
            </div>

            <div className="flex items-start gap-3">
                <Checkbox
                    id="mandate"
                    checked={mandateAccepted}
                    onCheckedChange={setMandateAccepted}
                />
                <label htmlFor="mandate" className="text-sm text-gray-700 cursor-pointer">
                    Ich akzeptiere das SEPA-Lastschriftmandat und erteile die Einzugsermächtigung
                </label>
            </div>

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800">{error}</p>
                </div>
            )}

            <Button
                type="submit"
                disabled={!stripe || processing || !mandateAccepted}
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
            >
                {processing ? (
                    <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        SEPA-Lastschrift wird eingerichtet...
                    </>
                ) : (
                    `${invoice.total_amount.toFixed(2)} € per Lastschrift bezahlen`
                )}
            </Button>

            <p className="text-xs text-gray-500 text-center">
                Die Abbuchung erfolgt in den nächsten 3-5 Werktagen nach Mandatserteilung.
            </p>
        </form>
    );
}