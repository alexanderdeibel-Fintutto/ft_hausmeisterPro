import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, X, Zap, Building2, Users, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import AuthGuard from '../components/AuthGuard';
import UpgradeFlow from '../components/integrations/stripe/UpgradeFlow';

export default function HausmeisterProPricing() {
    const navigate = useNavigate();
    const [prices, setPrices] = useState(null);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [currentSubscription, setCurrentSubscription] = useState(null);
    const [billingPeriod, setBillingPeriod] = useState('monthly');
    const [upgradeFlow, setUpgradeFlow] = useState({ isOpen: false, tier: null });

    useEffect(() => {
        loadPricingData();
    }, []);

    const loadPricingData = async () => {
        try {
            const currentUser = await base44.auth.me();
            setUser(currentUser);

            // Fetch Stripe prices - app_id wird als Query Parameter benötigt
            const response = await fetch(`${window.location.origin}/api/functions/getStripePrices?app_id=hausmeisterpro`, {
                headers: { 'Authorization': `Bearer ${await base44.auth.getToken()}` }
            }).then(r => r.json());

            setPrices(response.prices || response.data);
            
            // Get current subscription
            if (currentUser) {
                const subResponse = await base44.functions.invoke('getCurrentSubscription', {
                    user_id: currentUser.id
                });
                setCurrentSubscription(subResponse.data);
            }
        } catch (error) {
            console.error('Error loading pricing:', error);
            toast.error('Fehler beim Laden der Preise');
        } finally {
            setLoading(false);
        }
    };

    const tiers = [
        {
            name: 'Free',
            description: 'Kostenlos für Anfänger',
            price: 0,
            period: 'kostenlos',
            priceId: null,
            features: [
                { name: 'Bis zu 3 Objekte', included: true },
                { name: '1 Benutzer', included: true },
                { name: 'Basis Verwaltung', included: true },
                { name: 'Winterdienst-Modul', included: false },
                { name: 'KI-Assistent', included: false },
                { name: 'Kundenportal', included: false },
                { name: 'API-Zugang', included: false }
            ],
            cta: 'Aktueller Plan',
            highlight: false
        },
        {
            name: 'Starter',
            description: 'Perfekt für kleine Teams',
            price: 9.90,
            period: 'monatlich',
            monthlyPriceId: 'price_starter_monthly',
            yearlyPriceId: 'price_starter_yearly',
            features: [
                { name: 'Bis zu 25 Objekte', included: true },
                { name: '1 Benutzer', included: true },
                { name: 'Basis Verwaltung', included: true },
                { name: 'Winterdienst-Modul', included: true },
                { name: 'KI-Assistent', included: false },
                { name: 'Kundenportal', included: false },
                { name: 'API-Zugang', included: false }
            ],
            cta: 'Upgrade',
            highlight: false
        },
        {
            name: 'Pro',
            description: 'Für wachsende Unternehmen',
            price: 29.90,
            period: 'monatlich',
            monthlyPriceId: 'price_pro_monthly',
            yearlyPriceId: 'price_pro_yearly',
            features: [
                { name: 'Bis zu 100 Objekte', included: true },
                { name: 'Bis zu 5 Benutzer', included: true },
                { name: 'Erweiterte Verwaltung', included: true },
                { name: 'Winterdienst-Modul', included: true },
                { name: 'KI-Assistent', included: true },
                { name: 'Kundenportal', included: true },
                { name: 'API-Zugang', included: false }
            ],
            cta: 'Upgrade',
            highlight: true
        },
        {
            name: 'Business',
            description: 'Für große Organisationen',
            price: 79.90,
            period: 'monatlich',
            monthlyPriceId: 'price_business_monthly',
            yearlyPriceId: 'price_business_yearly',
            features: [
                { name: 'Unbegrenzte Objekte', included: true },
                { name: 'Unbegrenzte Benutzer', included: true },
                { name: 'Alle Features', included: true },
                { name: 'Winterdienst-Modul', included: true },
                { name: 'KI-Assistent', included: true },
                { name: 'Kundenportal', included: true },
                { name: 'API-Zugang', included: true }
            ],
            cta: 'Upgrade',
            highlight: false
        }
    ];

    const handleCheckout = async (tier) => {
        if (tier.name === 'Free') {
            toast.info('Sie nutzen bereits den kostenlosen Plan');
            return;
        }

        setUpgradeFlow({ isOpen: true, tier });
    };

    if (loading) {
        return (
            <AuthGuard>
                <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
                </div>
            </AuthGuard>
        );
    }

    return (
        <AuthGuard>
            <UpgradeFlow 
                isOpen={upgradeFlow.isOpen}
                tier={upgradeFlow.tier}
                onClose={() => setUpgradeFlow({ isOpen: false, tier: null })}
            />
            
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
                {/* Header */}
                <div className="bg-gradient-to-r from-pink-600 to-orange-600 text-white py-12">
                    <div className="max-w-6xl mx-auto px-4">
                        <button
                            onClick={() => navigate(-1)}
                            className="text-pink-100 hover:text-white mb-4 flex items-center gap-2 text-sm"
                        >
                            ← Zurück
                        </button>
                        <h1 className="text-5xl font-bold mb-3">Wählen Sie Ihren Plan</h1>
                        <p className="text-pink-100 text-xl max-w-2xl">
                            Alle Pläne beinhalten 14 Tage kostenlose Testphase. Kreditkarte erforderlich.
                        </p>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto px-4 py-12">
                    {/* Billing Period Toggle */}
                    <div className="flex justify-center mb-8">
                        <div className="bg-white rounded-lg shadow-sm p-1 flex gap-2">
                            <button
                                onClick={() => setBillingPeriod('monthly')}
                                className={`px-6 py-2 rounded font-medium transition ${
                                    billingPeriod === 'monthly'
                                        ? 'bg-pink-600 text-white'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                Monatlich
                            </button>
                            <button
                                onClick={() => setBillingPeriod('yearly')}
                                className={`px-6 py-2 rounded font-medium transition ${
                                    billingPeriod === 'yearly'
                                        ? 'bg-pink-600 text-white'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                Jährlich <span className="text-xs ml-1">20% Rabatt</span>
                            </button>
                        </div>
                    </div>

                    {/* Pricing Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                        {tiers.map((tier) => (
                            <Card
                                key={tier.name}
                                className={`relative transition transform duration-300 ${
                                    tier.highlight
                                        ? 'lg:scale-105 ring-2 ring-pink-600 shadow-2xl'
                                        : 'hover:shadow-lg hover:scale-102'
                                }`}
                            >
                                {tier.highlight && (
                                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                        <span className="bg-pink-600 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                                            <Zap className="w-4 h-4" /> Beliebt
                                        </span>
                                    </div>
                                )}

                                <CardHeader>
                                    <CardTitle className="text-2xl">{tier.name}</CardTitle>
                                    <p className="text-sm text-gray-600 mt-1">{tier.description}</p>

                                    <div className="mt-4">
                                        <div className="text-3xl font-bold">
                                            €{tier.price.toFixed(2)}
                                        </div>
                                        <p className="text-sm text-gray-600">pro {tier.period}</p>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-4">
                                    <Button
                                        onClick={() => handleCheckout(tier)}
                                        className={`w-full ${
                                            tier.highlight
                                                ? 'bg-pink-600 hover:bg-pink-700'
                                                : 'bg-gray-800 hover:bg-gray-900'
                                        }`}
                                        disabled={tier.name === 'Free'}
                                    >
                                        {tier.cta}
                                    </Button>

                                    <div className="space-y-3">
                                        {tier.features.map((feature, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center gap-3 text-sm"
                                            >
                                                {feature.included ? (
                                                    <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                                                ) : (
                                                    <X className="w-5 h-5 text-gray-300 flex-shrink-0" />
                                                )}
                                                <span
                                                    className={
                                                        feature.included
                                                            ? 'text-gray-900'
                                                            : 'text-gray-400'
                                                    }
                                                >
                                                    {feature.name}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* Features Comparison */}
                    <div className="mt-16">
                        <h2 className="text-3xl font-bold text-center mb-8">Detaillierter Vergleich</h2>
                        
                        <Card>
                            <CardContent className="p-6">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b">
                                                <th className="text-left py-4 px-4 font-semibold">Feature</th>
                                                <th className="text-center py-4 px-4 font-semibold">Free</th>
                                                <th className="text-center py-4 px-4 font-semibold">Starter</th>
                                                <th className="text-center py-4 px-4 font-semibold">Pro</th>
                                                <th className="text-center py-4 px-4 font-semibold">Business</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {[
                                                { feature: 'Objekte', values: ['3', '25', '100', '∞'] },
                                                { feature: 'Benutzer', values: ['1', '1', '5', '∞'] },
                                                { feature: 'Basis Verwaltung', values: ['✓', '✓', '✓', '✓'] },
                                                { feature: 'Winterdienst', values: ['✗', '✓', '✓', '✓'] },
                                                { feature: 'KI-Assistent', values: ['✗', '✗', '✓', '✓'] },
                                                { feature: 'Kundenportal', values: ['✗', '✗', '✓', '✓'] },
                                                { feature: 'API-Zugang', values: ['✗', '✗', '✗', '✓'] },
                                                { feature: 'Priority Support', values: ['✗', '✗', '✓', '✓'] }
                                            ].map((row, idx) => (
                                                <tr key={idx} className="border-b hover:bg-gray-50">
                                                    <td className="py-4 px-4 font-medium">{row.feature}</td>
                                                    {row.values.map((val, i) => (
                                                        <td key={i} className="text-center py-4 px-4">
                                                            {val === '✓' ? (
                                                                <Check className="w-5 h-5 text-green-600 mx-auto" />
                                                            ) : val === '✗' ? (
                                                                <X className="w-5 h-5 text-gray-300 mx-auto" />
                                                            ) : (
                                                                val
                                                            )}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* FAQ */}
                    <div className="mt-16">
                        <h2 className="text-3xl font-bold text-center mb-8">Häufig gestellte Fragen</h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {[
                                {
                                    q: 'Kann ich jederzeit kündigen?',
                                    a: 'Ja, Sie können Ihr Abonnement jederzeit kündigen. Es wird bis zum Ende des aktuellen Abrechnungszeitraums aktiv bleiben.'
                                },
                                {
                                    q: 'Gibt es eine kostenlose Testphase?',
                                    a: 'Starten Sie mit unserem kostenlosen Plan für bis zu 3 Objekte. Kein Upgrade erforderlich.'
                                },
                                {
                                    q: 'Was passiert mit meinen Daten?',
                                    a: 'Ihre Daten bleiben erhalten und sind auch nach der Kündigung einsehbar.'
                                },
                                {
                                    q: 'Bieten Sie Rabatte für Jahresabos an?',
                                    a: 'Ja, wählen Sie „Jährlich" und erhalten Sie 20% Rabatt gegenüber dem monatlichen Tarif.'
                                }
                            ].map((item, idx) => (
                                <Card key={idx}>
                                    <CardContent className="p-6">
                                        <h3 className="font-semibold mb-2 text-gray-900">{item.q}</h3>
                                        <p className="text-gray-600 text-sm">{item.a}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AuthGuard>
    );
}