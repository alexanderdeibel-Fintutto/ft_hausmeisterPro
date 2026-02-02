import React from 'react';
import AuthGuard from '../components/AuthGuard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AITaskGenerator from '../components/ai/AITaskGenerator';
import AITaskPrioritizer from '../components/ai/AITaskPrioritizer';
import AIRiskAnalyzer from '../components/ai/AIRiskAnalyzer';
import AIBudgetOptimizer from '../components/ai/AIBudgetOptimizer';
import AIRoadmapGenerator from '../components/ai/AIRoadmapGenerator';
import AIResourceAllocator from '../components/ai/AIResourceAllocator';
import AIChat from '../components/ai/AIChat';
import MietrechtChat from '../components/ai/MietrechtChat';
import { Sparkles } from 'lucide-react';

export default function AIAssistant() {
    return (
        <AuthGuard>
            <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-6">
                <div className="max-w-6xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                            <Sparkles className="w-8 h-8 text-purple-600" />
                            KI-Assistent
                        </h1>
                        <p className="text-gray-600">
                            Nutzen Sie KI-gestützte Funktionen für intelligente Aufgabenverwaltung
                        </p>
                    </div>

                    <Tabs defaultValue="chat" className="space-y-6">
                        <TabsList className="grid w-full grid-cols-8">
                            <TabsTrigger value="chat">Chat</TabsTrigger>
                            <TabsTrigger value="mietrecht">Mietrecht</TabsTrigger>
                            <TabsTrigger value="generate">Tasks</TabsTrigger>
                            <TabsTrigger value="prioritize">Priorität</TabsTrigger>
                            <TabsTrigger value="risks">Risiken</TabsTrigger>
                            <TabsTrigger value="budget">Budget</TabsTrigger>
                            <TabsTrigger value="roadmap">Roadmap</TabsTrigger>
                            <TabsTrigger value="resources">Ressourcen</TabsTrigger>
                        </TabsList>

                        <TabsContent value="chat" className="space-y-6">
                            <div className="h-[calc(100vh-250px)]">
                                <AIChat />
                            </div>
                        </TabsContent>

                        <TabsContent value="mietrecht" className="space-y-6">
                            <div className="h-[calc(100vh-250px)]">
                                <MietrechtChat />
                            </div>
                        </TabsContent>

                        <TabsContent value="generate" className="space-y-6">
                            <AITaskGenerator />
                            <div className="p-4 bg-white rounded-lg border">
                                <h3 className="font-semibold mb-2">Wie funktioniert's?</h3>
                                <ul className="text-sm text-gray-600 space-y-1">
                                    <li>• Wählen Sie ein Projekt aus</li>
                                    <li>• Die KI analysiert Projektname, Beschreibung und Zeitraum</li>
                                    <li>• Automatische Generierung von 8-15 detaillierten Tasks</li>
                                    <li>• Tasks werden mit Prioritäten, Zeitschätzungen und Tags erstellt</li>
                                </ul>
                            </div>
                        </TabsContent>

                        <TabsContent value="prioritize" className="space-y-6">
                            <AITaskPrioritizer />
                            <div className="p-4 bg-white rounded-lg border">
                                <h3 className="font-semibold mb-2">Wie funktioniert's?</h3>
                                <ul className="text-sm text-gray-600 space-y-1">
                                    <li>• Die KI analysiert alle Tasks des Projekts</li>
                                    <li>• Berücksichtigt Fortschritt, Deadline und Team-Auslastung</li>
                                    <li>• Erkennt kritische Pfade und Abhängigkeiten</li>
                                    <li>• Passt Prioritäten automatisch an</li>
                                    <li>• Gibt strategische Empfehlungen</li>
                                </ul>
                            </div>
                        </TabsContent>

                        <TabsContent value="risks" className="space-y-6">
                            <AIRiskAnalyzer />
                            <div className="p-4 bg-white rounded-lg border">
                                <h3 className="font-semibold mb-2">Wie funktioniert's?</h3>
                                <ul className="text-sm text-gray-600 space-y-1">
                                    <li>• Die KI analysiert Task-Daten, Zeitpläne und Team-Auslastung</li>
                                    <li>• Identifiziert proaktiv potenzielle Risiken</li>
                                    <li>• Bewertet Schwere und Wahrscheinlichkeit jedes Risikos</li>
                                    <li>• Schlägt konkrete Minderungsstrategien vor</li>
                                    <li>• Priorisiert Risiken nach Dringlichkeit</li>
                                </ul>
                            </div>
                        </TabsContent>

                        <TabsContent value="budget" className="space-y-6">
                            <AIBudgetOptimizer />
                            <div className="p-4 bg-white rounded-lg border">
                                <h3 className="font-semibold mb-2">Wie funktioniert's?</h3>
                                <ul className="text-sm text-gray-600 space-y-1">
                                    <li>• Die KI analysiert Budgetdaten, Zeiterfassung und Kosten</li>
                                    <li>• Identifiziert Budgetrisiken und Kostenschwankungen</li>
                                    <li>• Erstellt Prognosen für zukünftige Projektausgaben</li>
                                    <li>• Schlägt konkrete Einsparungspotenziale vor</li>
                                    <li>• Liefert sofortige und langfristige Handlungsempfehlungen</li>
                                </ul>
                            </div>
                        </TabsContent>

                        <TabsContent value="roadmap" className="space-y-6">
                            <AIRoadmapGenerator />
                            <div className="p-4 bg-white rounded-lg border">
                                <h3 className="font-semibold mb-2">Wie funktioniert's?</h3>
                                <ul className="text-sm text-gray-600 space-y-1">
                                    <li>• Erstellt automatisch Projekt-Phasen mit Zielen und Deliverables</li>
                                    <li>• Definiert wichtige Milestones mit Akzeptanzkriterien</li>
                                    <li>• Gruppiert Tasks in logische Cluster mit Abhängigkeiten</li>
                                    <li>• Plant Ressourcen basierend auf Team-Skills</li>
                                    <li>• Identifiziert potenzielle Risiken und Mitigation-Strategien</li>
                                </ul>
                            </div>
                        </TabsContent>

                        <TabsContent value="resources" className="space-y-6">
                            <AIResourceAllocator />
                            <div className="p-4 bg-white rounded-lg border">
                                <h3 className="font-semibold mb-2">Wie funktioniert's?</h3>
                                <ul className="text-sm text-gray-600 space-y-1">
                                    <li>• Analysiert Team-Skills, Auslastung und Performance-Metriken</li>
                                    <li>• Matched Tasks optimal zu verfügbaren Ressourcen</li>
                                    <li>• Berücksichtigt aktuelle Workload und Kapazitäten</li>
                                    <li>• Identifiziert überlastete und unterausgelastete Mitglieder</li>
                                    <li>• Gibt Empfehlungen zur Workload-Optimierung</li>
                                </ul>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </AuthGuard>
    );
}