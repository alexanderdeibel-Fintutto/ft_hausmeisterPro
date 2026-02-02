import React, { useState } from 'react';
import AuthGuard from '../components/AuthGuard';
import FeatureGate from '../components/hausmeister/FeatureGate';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TimeEntryList from '../components/time/TimeEntryList';
import TimeTracker from '../components/time/TimeTracker';
import ManualTimeEntry from '../components/time/ManualTimeEntry';
import AdvancedTimeAnalytics from '../components/time/AdvancedTimeAnalytics';
import AITimeAnalyzer from '../components/time/AITimeAnalyzer';
import AITimeSuggestions from '../components/time/AITimeSuggestions';
import TimePatternInsights from '../components/time/TimePatternInsights';
import CalendarTimeView from '../components/time/CalendarTimeView';
import { Clock } from 'lucide-react';
import { KIFloatingButton } from '../components/integrations/ki';

export default function TimeTracking() {
    return (
        <AuthGuard>
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                            <Clock className="w-8 h-8 text-blue-600" />
                            Zeiterfassung
                        </h1>
                        <p className="text-gray-600">
                            Arbeitszeit erfassen, verwalten und analysieren
                        </p>
                    </div>

                    <FeatureGate requiredTier="starter" featureName="Zeiterfassung">
                    <Tabs defaultValue="calendar" className="space-y-6">
                        <TabsList>
                            <TabsTrigger value="calendar">Kalender</TabsTrigger>
                            <TabsTrigger value="list">Einträge</TabsTrigger>
                            <TabsTrigger value="track">Tracker</TabsTrigger>
                            <TabsTrigger value="manual">Manuell</TabsTrigger>
                            <TabsTrigger value="ai-suggest">KI-Vorschläge</TabsTrigger>
                            <TabsTrigger value="analytics">Analysen</TabsTrigger>
                            <TabsTrigger value="ai">KI-Analyse</TabsTrigger>
                            <TabsTrigger value="patterns">Muster</TabsTrigger>
                        </TabsList>

                        <TabsContent value="calendar">
                            <CalendarTimeView />
                        </TabsContent>

                        <TabsContent value="list">
                            <TimeEntryList />
                        </TabsContent>

                        <TabsContent value="track">
                            <TimeTracker />
                        </TabsContent>

                        <TabsContent value="manual">
                            <ManualTimeEntry />
                        </TabsContent>

                        <TabsContent value="ai-suggest">
                            <FeatureGate requiredTier="pro" featureName="KI-Vorschläge">
                              <AITimeSuggestions />
                            </FeatureGate>
                        </TabsContent>

                        <TabsContent value="analytics">
                            <FeatureGate requiredTier="pro" featureName="Analysen">
                              <AdvancedTimeAnalytics />
                            </FeatureGate>
                        </TabsContent>

                        <TabsContent value="ai">
                            <FeatureGate requiredTier="business" featureName="KI-Analyse">
                              <AITimeAnalyzer />
                            </FeatureGate>
                        </TabsContent>

                        <TabsContent value="patterns">
                            <FeatureGate requiredTier="business" featureName="Mustererkennung">
                              <TimePatternInsights />
                            </FeatureGate>
                        </TabsContent>
                    </Tabs>

                    <KIFloatingButton 
                        context={{
                            page: 'time_tracking',
                            help_text: 'Ich kann dir bei der Zeiterfassung helfen'
                        }}
                    />
                    </FeatureGate>
                </div>
            </div>
        </AuthGuard>
    );
}