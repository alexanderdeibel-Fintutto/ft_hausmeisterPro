import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Crown, CreditCard, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSubscription } from '../components/integrations/stripe';
import useAuth from '../components/useAuth';
import HausmeisterHeader from '../components/hausmeister/HausmeisterHeader';
import BottomNav from '../components/hausmeister/BottomNav';
import AccessGate from '../components/AccessGate';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { createPageUrl } from '../utils';

export default function Settings() {
  const { user } = useAuth();
  const { tier, subscriptions, isLoading, customerId } = useSubscription();

  const tierNames = {
    free: 'Kostenlos',
    starter: 'Starter',
    pro: 'Pro',
    business: 'Business'
  };

  const tierColors = {
    free: 'bg-gray-100 text-gray-800',
    starter: 'bg-blue-100 text-blue-800',
    pro: 'bg-purple-100 text-purple-800',
    business: 'bg-amber-100 text-amber-800'
  };

  const handleManageBilling = () => {
    // Öffne Stripe Customer Portal
    window.open(`https://billing.stripe.com/p/login/test_xxx`, '_blank');
  };

  if (isLoading) {
    return (
      <AccessGate>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Lädt...</p>
          </div>
        </div>
      </AccessGate>
    );
  }

  return (
    <AccessGate>
      <FeatureGate requiredTier="free" featureName="Einstellungen">
        <div className="min-h-screen bg-gray-50 pb-20">
          <HausmeisterHeader />
          
          <div className="p-4 sm:p-6 max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Einstellungen</h1>

          {/* Subscription Overview */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-emerald-600" />
                Mein Abonnement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Aktueller Plan</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-lg font-bold text-gray-900">
                        {subscriptions[0]?.product_name || tierNames[tier]}
                      </p>
                      <Badge className={tierColors[tier]}>
                        {tierNames[tier]}
                      </Badge>
                    </div>
                  </div>
                  
                  {tier === 'free' ? (
                    <Link to={createPageUrl('Pricing')}>
                      <Button className="bg-emerald-600 hover:bg-emerald-700">
                        <Crown className="w-4 h-4 mr-2" />
                        Upgraden
                      </Button>
                    </Link>
                  ) : (
                    <Button 
                      variant="outline"
                      onClick={handleManageBilling}
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      Abrechnung verwalten
                    </Button>
                  )}
                </div>

                {subscriptions[0] && (
                  <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Status</span>
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Aktiv
                      </Badge>
                    </div>
                    
                    {subscriptions[0].renews_at && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Nächste Verlängerung</span>
                        <span className="font-medium text-gray-900">
                          {new Date(subscriptions[0].renews_at).toLocaleDateString('de-DE', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                    )}

                    {subscriptions[0].amount && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Preis</span>
                        <span className="font-medium text-gray-900">
                          €{(subscriptions[0].amount / 100).toFixed(2)}
                          {subscriptions[0].interval === 'month' ? '/Monat' : '/Jahr'}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Plan Features */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Inkludierte Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <FeatureItem 
                  name="Aufgaben-Management" 
                  included={true}
                />
                <FeatureItem 
                  name="Zeit-Tracking" 
                  included={true}
                />
                <FeatureItem 
                  name="Gebäude-Verwaltung" 
                  included={true}
                  limit={tier === 'free' ? '3 Gebäude' : tier === 'starter' ? '25 Gebäude' : 'Unbegrenzt'}
                />
                <FeatureItem 
                  name="KI-Assistent" 
                  included={tier === 'pro' || tier === 'business'}
                />
                <FeatureItem 
                  name="Winterdienst-Erfassung" 
                  included={tier === 'pro' || tier === 'business'}
                />
                <FeatureItem 
                  name="Kunden-Portal" 
                  included={tier === 'pro' || tier === 'business'}
                />
                <FeatureItem 
                  name="API-Zugriff" 
                  included={tier === 'business'}
                />
              </div>
            </CardContent>
          </Card>

          {/* Account Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Account</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-medium text-gray-900">{user?.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">E-Mail</p>
                  <p className="font-medium text-gray-900">{user?.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <BottomNav />
        </div>
      </FeatureGate>
    </AccessGate>
  );
}

function FeatureItem({ name, included, limit }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-gray-700">{name}</span>
      <div className="flex items-center gap-2">
        {limit && <span className="text-xs text-gray-500">{limit}</span>}
        {included ? (
          <CheckCircle className="w-4 h-4 text-emerald-600" />
        ) : (
          <AlertCircle className="w-4 h-4 text-gray-300" />
        )}
      </div>
    </div>
  );
}