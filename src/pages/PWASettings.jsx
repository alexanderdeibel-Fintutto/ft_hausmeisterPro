import React, { useState, useEffect } from 'react';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Smartphone, Bell, Download, WifiOff, Database } from 'lucide-react';
import { toast } from 'sonner';

export default function PWASettings() {
    const [isInstalled, setIsInstalled] = useState(false);
    const [pushEnabled, setPushEnabled] = useState(false);
    const [offlineDataSize, setOfflineDataSize] = useState(0);

    useEffect(() => {
        checkPWAStatus();
        checkOfflineDataSize();
    }, []);

    const checkPWAStatus = () => {
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
        setIsInstalled(isStandalone);
        setPushEnabled(Notification.permission === 'granted');
    };

    const checkOfflineDataSize = async () => {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            const estimate = await navigator.storage.estimate();
            setOfflineDataSize(Math.round(estimate.usage / 1024 / 1024));
        }
    };

    const handlePushToggle = async () => {
        if (!pushEnabled) {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                setPushEnabled(true);
                toast.success('Push-Benachrichtigungen aktiviert');
            }
        } else {
            toast.info('Push-Benachrichtigungen können nur in den Browser-Einstellungen deaktiviert werden');
        }
    };

    const clearOfflineData = async () => {
        if ('indexedDB' in window) {
            indexedDB.deleteDatabase('HausmeisterProOffline');
            if ('caches' in window) {
                const cacheNames = await caches.keys();
                await Promise.all(cacheNames.map(name => caches.delete(name)));
            }
            setOfflineDataSize(0);
            toast.success('Offline-Daten gelöscht');
        }
    };

    return (
        <AuthGuard>
            <FeatureGate requiredTier="free" featureName="PWA-Einstellungen">
                <div className="min-h-screen bg-gray-50 p-6">
                    <div className="max-w-4xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                            <Smartphone className="w-8 h-8 text-blue-600" />
                            PWA-Einstellungen
                        </h1>
                        <p className="text-gray-600">
                            Verwalten Sie Progressive Web App Features
                        </p>
                    </div>

                    <div className="space-y-6">
                        {/* Installation Status */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Download className="w-5 h-5" />
                                    App-Installation
                                </CardTitle>
                                <CardDescription>
                                    Status der App-Installation auf diesem Gerät
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium">Installationsstatus</p>
                                        <p className="text-sm text-gray-600">
                                            {isInstalled 
                                                ? 'Die App ist installiert und läuft im Standalone-Modus'
                                                : 'Die App läuft im Browser'}
                                        </p>
                                    </div>
                                    <Badge variant={isInstalled ? 'default' : 'outline'}>
                                        {isInstalled ? 'Installiert' : 'Nicht installiert'}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Push Notifications */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Bell className="w-5 h-5" />
                                    Push-Benachrichtigungen
                                </CardTitle>
                                <CardDescription>
                                    Erhalten Sie wichtige Updates und Erinnerungen
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <Label htmlFor="push-notifications">
                                            Push-Benachrichtigungen aktivieren
                                        </Label>
                                        <p className="text-sm text-gray-600 mt-1">
                                            Benachrichtigungen über neue Aufgaben, Deadlines und Updates
                                        </p>
                                    </div>
                                    <Switch
                                        id="push-notifications"
                                        checked={pushEnabled}
                                        onCheckedChange={handlePushToggle}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Offline Data */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <WifiOff className="w-5 h-5" />
                                    Offline-Daten
                                </CardTitle>
                                <CardDescription>
                                    Auf Daten zugreifen, auch ohne Internetverbindung
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium">Gespeicherte Daten</p>
                                        <p className="text-sm text-gray-600">
                                            Tasks, Projekte und Teams werden automatisch für Offline-Zugriff gespeichert
                                        </p>
                                    </div>
                                    <Badge variant="outline">
                                        <Database className="w-3 h-3 mr-1" />
                                        {offlineDataSize} MB
                                    </Badge>
                                </div>
                                <Button 
                                    variant="outline" 
                                    onClick={clearOfflineData}
                                    className="w-full"
                                >
                                    Offline-Daten löschen
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Features */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Verfügbare Features</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex items-start gap-3">
                                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                                        <div>
                                            <p className="font-medium">Offline-Zugriff</p>
                                            <p className="text-sm text-gray-600">
                                                Arbeiten Sie auch ohne Internetverbindung weiter
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                                        <div>
                                            <p className="font-medium">Automatische Synchronisation</p>
                                            <p className="text-sm text-gray-600">
                                                Ihre Änderungen werden automatisch synchronisiert
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                                        <div>
                                            <p className="font-medium">Schneller Start</p>
                                            <p className="text-sm text-gray-600">
                                                Blitzschneller App-Start durch Caching
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                                        <div>
                                            <p className="font-medium">Native App-Erlebnis</p>
                                            <p className="text-sm text-gray-600">
                                                Voller Bildschirm, keine Browser-UI
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                    </div>
                </div>
            </FeatureGate>
        </AuthGuard>
    );
}