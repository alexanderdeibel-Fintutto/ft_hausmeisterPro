import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

export default function StripeCardPayment({ invoice }) {
    const stripe = useStripe();
    const elements = useElements();
    const [processing, setProcessing] = useState(false);
    const [succeeded, setSucceeded] = useState(false);
    const [error, setError] = useState(null);
    const [clientSecret, setClientSecret] = useState(null);

    // Payment Intent erstellen bei Mount
    React.useEffect(() => {
        const createPaymentIntent = async () => {
            try {
                const response = await base44.functions.invoke('createPaymentIntent', {
                    invoiceId: invoice.id
                });
                setClientSecret(response.data.clientSecret);
            } catch (error) {
                console.error('Payment Intent creation failed:', error);
                setError('Zahlung konnte nicht initialisiert werden');
            }
        };

        createPaymentIntent();
    }, [invoice.id]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!stripe || !elements) {
            return;
        }

        setProcessing(true);
        setError(null);

        try {
            const { error: submitError } = await elements.submit();
            if (submitError) {
                setError(submitError.message);
                setProcessing(false);
                return;
            }

            const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
                elements,
                confirmParams: {
                    return_url: window.location.href,
                },
                redirect: 'if_required'
            });

            if (confirmError) {
                setError(confirmError.message);
                toast.error('Zahlung fehlgeschlagen');
            } else if (paymentIntent.status === 'succeeded') {
                setSucceeded(true);
                toast.success('Zahlung erfolgreich!');
            }
        } catch (err) {
            console.error('Payment error:', err);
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
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Zahlung erfolgreich!</h3>
                <p className="text-gray-600">
                    Ihre Zahlung wurde erfolgreich verarbeitet. Sie erhalten eine Bestätigung per E-Mail.
                </p>
            </Card>
        );
    }

    if (!clientSecret) {
        return (
            <div className="text-center py-8">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
                <p className="text-gray-600">Zahlungsformular wird geladen...</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <PaymentElement />

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800">{error}</p>
                </div>
            )}

            <Button
                type="submit"
                disabled={!stripe || processing}
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
            >
                {processing ? (
                    <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Zahlung wird verarbeitet...
                    </>
                ) : (
                    `${invoice.total_amount.toFixed(2)} € bezahlen`
                )}
            </Button>

            <p className="text-xs text-gray-500 text-center">
                Ihre Zahlung wird sicher über Stripe verarbeitet. Ihre Kartendaten werden verschlüsselt übertragen.
            </p>
        </form>
    );
}