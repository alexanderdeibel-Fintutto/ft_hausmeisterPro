import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Sparkles, Loader2, CheckCircle, Lightbulb, TrendingUp, AlertTriangle, Target } from 'lucide-react';
import { toast } from 'sonner';

export default function AIReportGenerator() {
    const [description, setDescription] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [result, setResult] = useState(null);

    const handleGenerate = async () => {
        if (!description.trim()) {
            toast.error('Bitte geben Sie eine Beschreibung ein');
            return;
        }

        setIsGenerating(true);
        setResult(null);

        try {
            const response = await base44.functions.invoke('generateAIReport', {
                description: description
            });

            if (response.data.success) {
                setResult(response.data);
                toast.success(response.data.message);
            } else {
                toast.error('Fehler beim Generieren des Reports');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Fehler beim Generieren des Reports');
        } finally {
            setIsGenerating(false);
        }
    };

    const examples = [
        "Zeige mir die Produktivität meines Teams im letzten Monat mit Zeiterfassung pro Projekt",
        "Erstelle einen Report über überfällige Tasks gruppiert nach Priorität",
        "Analysiere die Budget-Nutzung aller aktiven Projekte mit Abweichungen",
        "Vergleiche die Performance verschiedener Teams basierend auf Abschlussraten"
    ];

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-purple-600" />
                        KI-Report-Generator
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <p className="text-sm text-gray-600 mb-3">
                            Beschreiben Sie in natürlicher Sprache, welchen Report Sie erstellen möchten. 
                            Die KI wählt automatisch die passenden Metriken und Visualisierungen.
                        </p>
                        
                        <Textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="z.B. Zeige mir die Produktivität meines Teams im letzten Monat..."
                            rows={4}
                            className="mb-3"
                        />

                        <Button 
                            onClick={handleGenerate} 
                            disabled={isGenerating || !description.trim()}
                            className="w-full bg-purple-600 hover:bg-purple-700"
                        >
                            {isGenerating ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    KI generiert Report...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    Report generieren
                                </>
                            )}
                        </Button>
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-gray-700 mb-2">Beispiele:</p>
                        <div className="space-y-2">
                            {examples.map((example, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setDescription(example)}
                                    className="w-full text-left p-2 text-sm text-gray-600 hover:bg-gray-50 rounded border border-gray-200 hover:border-purple-300 transition-colors"
                                >
                                    💡 {example}
                                </button>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {result && (
                <Card className="border-purple-200 bg-purple-50/50">
                    <CardHeader>
                        <div className="flex items-start gap-3">
                            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <CardTitle className="text-purple-900">{result.template.name}</CardTitle>
                                <p className="text-sm text-purple-700 mt-1">{result.template.description}</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h4 className="font-semibold text-purple-900 mb-2">Ausgewählte Metriken</h4>
                            <div className="flex flex-wrap gap-2">
                                {result.template.config.metrics?.map((metric, idx) => (
                                    <Badge key={idx} variant="outline" className="bg-white">
                                        {metric.replace(/_/g, ' ')}
                                    </Badge>
                                ))}
                            </div>
                        </div>

                        {result.template.config.visualization_details && (
                            <div>
                                <h4 className="font-semibold text-purple-900 mb-2">Visualisierungen</h4>
                                <div className="space-y-2">
                                    {result.template.config.visualization_details.map((viz, idx) => (
                                        <div key={idx} className="p-3 bg-white rounded border">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Badge className="bg-purple-100 text-purple-800">
                                                    {viz.type.replace(/_/g, ' ')}
                                                </Badge>
                                                <span className="font-medium text-sm">{viz.title}</span>
                                            </div>
                                            <p className="text-xs text-gray-600">
                                                Metriken: {viz.metrics?.join(', ')}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {result.template.config.groupBy && (
                            <div>
                                <h4 className="font-semibold text-purple-900 mb-2">Gruppierung</h4>
                                <Badge variant="outline" className="bg-white">
                                    Nach {result.template.config.groupBy}
                                </Badge>
                            </div>
                        )}

                        {result.ai_insights && result.ai_insights.length > 0 && (
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                                    <Lightbulb className="w-4 h-4" />
                                    KI-Insights
                                </h4>
                                <ul className="space-y-1">
                                    {result.ai_insights.map((insight, idx) => (
                                        <li key={idx} className="text-sm text-blue-800">
                                            • {insight}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <p className="text-xs text-purple-600">
                            ✓ Report-Template wurde gespeichert und ist unter "Gespeicherte Templates" verfügbar
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}