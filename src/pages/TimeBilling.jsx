import React from 'react';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import BillingOverview from '../components/billing/BillingOverview';
import TimeInvoiceGenerator from '../components/billing/TimeInvoiceGenerator';
import InvoiceList from '../components/billing/InvoiceList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DollarSign } from 'lucide-react';

export default function TimeBilling() {
    return (
        <AuthGuard>
            <FeatureGate requiredTier="starter" featureName="Zeitabrechnung">
                <div className="min-h-screen bg-gray-50 p-6">
                    <div className="max-w-7xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                            <DollarSign className="w-8 h-8 text-green-600" />
                            Zeitabrechnung
                        </h1>
                        <p className="text-gray-600">
                            Erfasste Zeiten verwalten und abrechnen
                        </p>
                    </div>

                    <BillingOverview />

                    <Tabs defaultValue="generate" className="mt-6">
                        <TabsList>
                            <TabsTrigger value="generate">Rechnung erstellen</TabsTrigger>
                            <TabsTrigger value="invoices">Rechnungen</TabsTrigger>
                        </TabsList>

                        <TabsContent value="generate" className="mt-6">
                            <TimeInvoiceGenerator />
                        </TabsContent>

                        <TabsContent value="invoices" className="mt-6">
                            <InvoiceList />
                        </TabsContent>
                    </Tabs>
                    </div>
                </div>
            </FeatureGate>
        </AuthGuard>
    );
}