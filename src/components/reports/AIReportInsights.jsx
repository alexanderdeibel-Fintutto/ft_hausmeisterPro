import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Brain, Loader2, TrendingUp, AlertTriangle, Target, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';

export default function AIReportInsights() {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState(null);

    const handleAnalyze = async () => {
        setIsAnalyzing(true);
        setAnalysis(null);

        try {
            const response = await base44.functions.invoke('analyzeReportData', {
                reportType: 'overview',
                filters: {}
            });

            if (response.data.success) {
                setAnalysis(response.data);
                toast.success('Analyse abgeschlossen');
            } else {
                toast.error('Fehler bei der Analyse');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Fehler bei der Analyse');
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-blue-600" />
                    KI-Datenanalyse & Insights
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <p className="text-sm text-gray-600">
                    Lassen Sie die KI Ihre Projektdaten analysieren und intelligente Insights, Trends und 
                    Handlungsempfehlungen generieren.
                </p>

                <Button 
                    onClick={handleAnalyze} 
                    disabled={isAnalyzing}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                >
                    {isAnalyzing ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            KI analysiert Daten...
                        </>
                    ) : (
                        <>
                            <Brain className="w-4 h-4 mr-2" />
                            Daten analysieren
                        </>
                    )}
                </Button>

                {analysis && (
                    <div className="space-y-4">
                        {/* Metriken */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 border rounded-lg bg-white">
                                <p className="text-xs text-gray-600">Tasks</p>
                                <p className="text-2xl font-bold text-blue-600">
                                    {analysis.metrics.completedTasks}/{analysis.metrics.totalTasks}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {analysis.metrics.completionRate}% abgeschlossen
                                </p>
                            </div>
                            <div className="p-3 border rounded-lg bg-white">
                                <p className="text-xs text-gray-600">Arbeitsstunden</p>
                                <p className="text-2xl font-bold text-green-600">
                                    {analysis.metrics.totalHours}h
                                </p>
                            </div>
                        </div>

                        {/* Zusammenfassung */}
                        {analysis.ai_analysis.summary && (
                            <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
                                <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                                    <Brain className="w-4 h-4" />
                                    Zusammenfassung
                                </h4>
                                <p className="text-sm text-blue-800">{analysis.ai_analysis.summary}</p>
                            </div>
                        )}

                        {/* Key Insights */}
                        {analysis.ai_analysis.key_insights && analysis.ai_analysis.key_insights.length > 0 && (
                            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                                <h4 className="font-semibold text-green-900 mb-3 flex items-center gap-2">
                                    <Lightbulb className="w-4 h-4" />
                                    Wichtigste Erkenntnisse
                                </h4>
                                <ul className="space-y-2">
                                    {analysis.ai_analysis.key_insights.map((insight, idx) => (
                                        <li key={idx} className="text-sm text-green-800 flex items-start gap-2">
                                            <span className="text-green-600 mt-0.5">✓</span>
                                            <span>{insight}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Trends */}
                        {analysis.ai_analysis.trends && analysis.ai_analysis.trends.length > 0 && (
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                                    <TrendingUp className="w-4 h-4" />
                                    Identifizierte Trends
                                </h4>
                                <ul className="space-y-2">
                                    {analysis.ai_analysis.trends.map((trend, idx) => (
                                        <li key={idx} className="text-sm text-blue-800 flex items-start gap-2">
                                            <span className="text-blue-600 mt-0.5">📈</span>
                                            <span>{trend}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Risiken */}
                        {analysis.ai_analysis.risks && analysis.ai_analysis.risks.length > 0 && (
                            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                                <h4 className="font-semibold text-orange-900 mb-3 flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4" />
                                    Potenzielle Risiken
                                </h4>
                                <ul className="space-y-2">
                                    {analysis.ai_analysis.risks.map((risk, idx) => (
                                        <li key={idx} className="text-sm text-orange-800 flex items-start gap-2">
                                            <span className="text-orange-600 mt-0.5">⚠</span>
                                            <span>{risk}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Empfehlungen */}
                        {analysis.ai_analysis.recommendations && analysis.ai_analysis.recommendations.length > 0 && (
                            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                                <h4 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                                    <Target className="w-4 h-4" />
                                    Handlungsempfehlungen
                                </h4>
                                <ul className="space-y-2">
                                    {analysis.ai_analysis.recommendations.map((rec, idx) => (
                                        <li key={idx} className="text-sm text-purple-800 flex items-start gap-2">
                                            <span className="text-purple-600 mt-0.5">→</span>
                                            <span>{rec}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}