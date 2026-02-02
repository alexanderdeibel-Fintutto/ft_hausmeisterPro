import React from 'react';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AlertConfiguration from '../components/alerts/AlertConfiguration';
import { Bell, Sparkles, Info } from 'lucide-react';

export default function AlertSettings() {
    return (
        <AuthGuard>
            <FeatureGate requiredTier="pro" featureName="Intelligente Benachrichtigungen">
                <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-6xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                            <Bell className="w-8 h-8 text-blue-600" />
                            Intelligente Benachrichtigungen
                        </h1>
                        <p className="text-gray-600">
                            Konfigurieren Sie KI-gestützte Alerts mit automatischer Priorisierung und Spam-Reduktion
                        </p>
                    </div>

                    <Card className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-purple-600" />
                                KI-gestützte Benachrichtigungen
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2 text-sm text-gray-700">
                                <p className="flex items-start gap-2">
                                    <span className="text-blue-600">✓</span>
                                    <span><strong>Automatische Erkennung</strong> kritischer Ereignisse wie überfällige Tasks, Budgetrisiken und ungewöhnliche Zeitaufwände</span>
                                </p>
                                <p className="flex items-start gap-2">
                                    <span className="text-blue-600">✓</span>
                                    <span><strong>KI-Bewertung</strong> der Wichtigkeit und Relevanz basierend auf Ihrem Kontext und Arbeitsmuster</span>
                                </p>
                                <p className="flex items-start gap-2">
                                    <span className="text-blue-600">✓</span>
                                    <span><strong>Spam-Reduktion</strong> durch intelligente Filterung und optimale Zeitplanung</span>
                                </p>
                                <p className="flex items-start gap-2">
                                    <span className="text-blue-600">✓</span>
                                    <span><strong>Anpassbare Schwellenwerte</strong> und Benachrichtigungskanäle für jeden Alert-Typ</span>
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Tabs defaultValue="config" className="space-y-6">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="config">Alert-Konfiguration</TabsTrigger>
                            <TabsTrigger value="info">Funktionsweise</TabsTrigger>
                        </TabsList>

                        <TabsContent value="config">
                            <AlertConfiguration />
                        </TabsContent>

                        <TabsContent value="info">
                            <div className="space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">Verfügbare Alert-Typen</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="p-4 border rounded-lg">
                                            <h4 className="font-semibold mb-2">🕐 Überfällige Tasks</h4>
                                            <p className="text-sm text-gray-600">
                                                Automatische Benachrichtigung, wenn eine konfigurierbare Anzahl von Tasks überfällig ist.
                                                Die KI berücksichtigt Ihre Arbeitsbelastung und priorisiert kritische Tasks.
                                            </p>
                                        </div>

                                        <div className="p-4 border rounded-lg">
                                            <h4 className="font-semibold mb-2">📅 Bevorstehende Deadlines</h4>
                                            <p className="text-sm text-gray-600">
                                                Warnung vor nahenden Fristen (X Tage vorher). Die KI passt Warnungen an Ihre 
                                                Arbeitsgeschwindigkeit und verfügbare Zeit an.
                                            </p>
                                        </div>

                                        <div className="p-4 border rounded-lg">
                                            <h4 className="font-semibold mb-2">💰 Budget-Risiken</h4>
                                            <p className="text-sm text-gray-600">
                                                Proaktive Warnungen bei Budgetüberschreitungen oder -prognosen. 
                                                Schwellenwert konfigurierbar (z.B. bei 80% Budget erreicht).
                                            </p>
                                        </div>

                                        <div className="p-4 border rounded-lg">
                                            <h4 className="font-semibold mb-2">📊 Ungewöhnliche Zeitaufwände</h4>
                                            <p className="text-sm text-gray-600">
                                                Erkennung von Abweichungen in Ihren Arbeitsmustern (z.B. 50% mehr/weniger Zeit als üblich).
                                                Hilft bei der Identifikation von Ineffizienzen oder Überlastung.
                                            </p>
                                        </div>

                                        <div className="p-4 border rounded-lg">
                                            <h4 className="font-semibold mb-2">⚠️ High-Priority Tasks</h4>
                                            <p className="text-sm text-gray-600">
                                                Sofortige Benachrichtigung bei neuen oder offenen High-Priority Tasks.
                                            </p>
                                        </div>

                                        <div className="p-4 border rounded-lg">
                                            <h4 className="font-semibold mb-2">🎯 Projektverzögerungen</h4>
                                            <p className="text-sm text-gray-600">
                                                Automatische Erkennung von Projekten, die hinter dem Zeitplan liegen.
                                            </p>
                                        </div>

                                        <div className="p-4 border rounded-lg">
                                            <h4 className="font-semibold mb-2">👥 Team-Performance</h4>
                                            <p className="text-sm text-gray-600">
                                                Regelmäßige Updates zu Team-Leistung und wichtigen Änderungen.
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-purple-50 border-purple-200">
                                    <CardHeader>
                                        <CardTitle className="text-base text-purple-900 flex items-center gap-2">
                                            <Sparkles className="w-5 h-5" />
                                            KI-Bewertung
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="text-sm text-purple-800 space-y-2">
                                        <p>Die KI analysiert für jede Benachrichtigung:</p>
                                        <ul className="list-disc list-inside space-y-1 ml-2">
                                            <li>Ihre aktuelle Arbeitsbelastung und aktive Tasks</li>
                                            <li>Tageszeit und Wochentag (keine Störungen zu ungünstigen Zeiten)</li>
                                            <li>Anzahl ungelesener Benachrichtigungen (Vermeidung von Überflutung)</li>
                                            <li>Ihre konfigurierten Präferenzen und Schwellenwerte</li>
                                            <li>Relevanz der Benachrichtigung für Ihre Rolle</li>
                                        </ul>
                                        <p className="pt-2">
                                            <strong>Ergebnis:</strong> Benachrichtigungen werden priorisiert, zeitlich optimiert oder 
                                            bei geringer Relevanz unterdrückt.
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base flex items-center gap-2">
                                            <Info className="w-5 h-5 text-blue-600" />
                                            Benachrichtigungskanäle
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3 text-sm">
                                            <div className="flex items-start gap-3">
                                                <Bell className="w-5 h-5 text-blue-600 mt-0.5" />
                                                <div>
                                                    <strong>In-App:</strong> Benachrichtigungen erscheinen in der Anwendung
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <Bell className="w-5 h-5 text-green-600 mt-0.5" />
                                                <div>
                                                    <strong>E-Mail:</strong> Versand per E-Mail mit vollständigen Details
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <Bell className="w-5 h-5 text-purple-600 mt-0.5" />
                                                <div>
                                                    <strong>Push:</strong> Push-Benachrichtigungen auf Ihrem Gerät (zukünftig)
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
            </FeatureGate>
        </AuthGuard>
    );
}