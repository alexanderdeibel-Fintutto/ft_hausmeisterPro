import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { 
    Wallet, Loader2, TrendingUp, TrendingDown, AlertTriangle, 
    Lightbulb, PiggyBank, Target, ArrowRight, ChevronDown, ChevronUp
} from 'lucide-react';
import { toast } from 'sonner';

const healthColors = {
    healthy: 'bg-green-100 text-green-800 border-green-300',
    at_risk: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    critical: 'bg-red-100 text-red-800 border-red-300'
};

const severityColors = {
    low: 'bg-blue-100 text-blue-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-orange-100 text-orange-800',
    critical: 'bg-red-100 text-red-800'
};

const trendIcons = {
    improving: <TrendingDown className="w-4 h-4 text-green-600" />,
    stable: <span className="w-4 h-4 inline-block text-gray-500">→</span>,
    worsening: <TrendingUp className="w-4 h-4 text-red-600" />
};

export default function AIBudgetOptimizer() {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState(null);
    const [selectedProject, setSelectedProject] = useState('all');
    const [expandedSections, setExpandedSections] = useState({ risks: true, forecasts: true, savings: true });

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const handleAnalyze = async () => {
        setIsAnalyzing(true);
        setAnalysis(null);

        try {
            const response = await base44.functions.invoke('analyzeBudgetOptimization', {
                projectId: selectedProject !== 'all' ? selectedProject : null
            });

            if (response.data.success) {
                setAnalysis(response.data);
                toast.success('Budgetanalyse abgeschlossen');
            } else {
                toast.error('Fehler bei der Analyse');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Fehler bei der Budgetanalyse');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const toggleSection = (section) => {
        setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Wallet className="w-5 h-5 text-emerald-600" />
                        KI-Budgetoptimierung
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-gray-600">
                        Lassen Sie die KI Budgetrisiken identifizieren, Ausgaben prognostizieren und 
                        Einsparungspotenziale aufzeigen.
                    </p>

                    <div className="flex gap-3">
                        <Select value={selectedProject} onValueChange={setSelectedProject}>
                            <SelectTrigger className="w-64">
                                <SelectValue placeholder="Projekt auswählen" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Alle Projekte</SelectItem>
                                {projects.map(p => (
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Button 
                            onClick={handleAnalyze} 
                            disabled={isAnalyzing}
                            className="bg-emerald-600 hover:bg-emerald-700"
                        >
                            {isAnalyzing ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Analysiere Budget...
                                </>
                            ) : (
                                <>
                                    <Wallet className="w-4 h-4 mr-2" />
                                    Budget analysieren
                                </>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {analysis && (
                <>
                    {/* Gesundheitsübersicht */}
                    <Card className={`border-2 ${healthColors[analysis.ai_analysis.overall_budget_health]}`}>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold">Budget-Gesundheit</h3>
                                    <p className="text-sm text-gray-600 mt-1">{analysis.ai_analysis.summary}</p>
                                </div>
                                <Badge className={`text-lg px-4 py-2 ${healthColors[analysis.ai_analysis.overall_budget_health]}`}>
                                    {analysis.ai_analysis.overall_budget_health === 'healthy' ? 'Gesund' :
                                     analysis.ai_analysis.overall_budget_health === 'at_risk' ? 'Gefährdet' : 'Kritisch'}
                                </Badge>
                            </div>

                            {/* Schnellübersicht */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                                {analysis.project_analyses.slice(0, 4).map(p => (
                                    <div key={p.project_id} className="p-3 bg-white rounded-lg border">
                                        <p className="text-xs text-gray-500 truncate">{p.project_name}</p>
                                        <p className="text-lg font-bold">{p.metrics.budgetUsagePercent}%</p>
                                        <Progress value={parseFloat(p.metrics.budgetUsagePercent)} className="h-1.5 mt-1" />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Monatstrends */}
                    {analysis.monthly_trends?.length > 0 && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base">Kostenentwicklung (6 Monate)</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={200}>
                                    <LineChart data={analysis.monthly_trends}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" fontSize={12} />
                                        <YAxis fontSize={12} />
                                        <Tooltip formatter={(v) => formatCurrency(v)} />
                                        <Legend />
                                        <Line type="monotone" dataKey="cost" name="Kosten" stroke="#10b981" strokeWidth={2} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}

                    {/* Sofortige Maßnahmen */}
                    {analysis.ai_analysis.immediate_actions?.length > 0 && (
                        <Card className="border-orange-200 bg-orange-50">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base text-orange-900 flex items-center gap-2">
                                    <AlertTriangle className="w-5 h-5" />
                                    Sofortige Maßnahmen
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {analysis.ai_analysis.immediate_actions.map((action, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-orange-800">
                                            <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                            <span>{action}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    )}

                    {/* Budgetrisiken */}
                    {analysis.ai_analysis.budget_risks?.length > 0 && (
                        <Card>
                            <CardHeader 
                                className="cursor-pointer hover:bg-gray-50"
                                onClick={() => toggleSection('risks')}
                            >
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <AlertTriangle className="w-5 h-5 text-orange-600" />
                                        Budgetrisiken ({analysis.ai_analysis.budget_risks.length})
                                    </CardTitle>
                                    {expandedSections.risks ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                </div>
                            </CardHeader>
                            {expandedSections.risks && (
                                <CardContent className="space-y-3">
                                    {analysis.ai_analysis.budget_risks.map((risk, idx) => (
                                        <div key={idx} className={`p-4 rounded-lg border ${severityColors[risk.severity]} border-opacity-50`}>
                                            <div className="flex items-start justify-between mb-2">
                                                <div>
                                                    <h4 className="font-semibold">{risk.risk_type}</h4>
                                                    <Badge variant="outline" className="text-xs mt-1">{risk.project_name}</Badge>
                                                </div>
                                                <Badge className={severityColors[risk.severity]}>{risk.severity}</Badge>
                                            </div>
                                            <p className="text-sm mb-2">{risk.description}</p>
                                            <div className="text-xs space-y-1">
                                                <p><strong>Auswirkung:</strong> {risk.potential_impact}</p>
                                                <p className="text-green-700"><strong>Empfehlung:</strong> {risk.recommended_action}</p>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            )}
                        </Card>
                    )}

                    {/* Kostenprognosen */}
                    {analysis.ai_analysis.cost_forecasts?.length > 0 && (
                        <Card>
                            <CardHeader 
                                className="cursor-pointer hover:bg-gray-50"
                                onClick={() => toggleSection('forecasts')}
                            >
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <Target className="w-5 h-5 text-blue-600" />
                                        Kostenprognosen ({analysis.ai_analysis.cost_forecasts.length})
                                    </CardTitle>
                                    {expandedSections.forecasts ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                </div>
                            </CardHeader>
                            {expandedSections.forecasts && (
                                <CardContent>
                                    <div className="space-y-4">
                                        {analysis.ai_analysis.cost_forecasts.map((forecast, idx) => (
                                            <div key={idx} className="p-4 border rounded-lg">
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="font-semibold">{forecast.project_name}</h4>
                                                    <div className="flex items-center gap-2">
                                                        {trendIcons[forecast.trend]}
                                                        <Badge variant="outline">
                                                            Konfidenz: {forecast.confidence === 'high' ? 'Hoch' : forecast.confidence === 'medium' ? 'Mittel' : 'Niedrig'}
                                                        </Badge>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-4 gap-4 text-sm">
                                                    <div>
                                                        <p className="text-gray-500">Budget</p>
                                                        <p className="font-semibold">{formatCurrency(forecast.budget)}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-gray-500">Aktuell</p>
                                                        <p className="font-semibold">{formatCurrency(forecast.current_cost)}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-gray-500">Prognose</p>
                                                        <p className="font-semibold">{formatCurrency(forecast.projected_final_cost)}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-gray-500">Abweichung</p>
                                                        <p className={`font-semibold ${forecast.variance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                                            {forecast.variance > 0 ? '+' : ''}{formatCurrency(forecast.variance)} ({forecast.variance_percent?.toFixed(1)}%)
                                                        </p>
                                                    </div>
                                                </div>
                                                <Progress 
                                                    value={Math.min(100, (forecast.current_cost / forecast.budget) * 100)} 
                                                    className="h-2 mt-3" 
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    )}

                    {/* Sparvorschläge */}
                    {analysis.ai_analysis.cost_saving_suggestions?.length > 0 && (
                        <Card className="border-green-200">
                            <CardHeader 
                                className="cursor-pointer hover:bg-gray-50"
                                onClick={() => toggleSection('savings')}
                            >
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base flex items-center gap-2 text-green-800">
                                        <PiggyBank className="w-5 h-5" />
                                        Einsparungspotenziale ({analysis.ai_analysis.cost_saving_suggestions.length})
                                    </CardTitle>
                                    {expandedSections.savings ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                </div>
                            </CardHeader>
                            {expandedSections.savings && (
                                <CardContent className="space-y-3">
                                    {analysis.ai_analysis.cost_saving_suggestions
                                        .sort((a, b) => a.priority - b.priority)
                                        .map((suggestion, idx) => (
                                            <div key={idx} className="p-4 bg-green-50 rounded-lg border border-green-200">
                                                <div className="flex items-start justify-between mb-2">
                                                    <div className="flex items-center gap-2">
                                                        <Lightbulb className="w-5 h-5 text-green-600" />
                                                        <h4 className="font-semibold text-green-900">{suggestion.title}</h4>
                                                    </div>
                                                    <Badge className="bg-green-600 text-white">
                                                        ~{suggestion.estimated_savings}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-green-800 mb-2">{suggestion.description}</p>
                                                <div className="flex items-center gap-4 text-xs">
                                                    <span className="text-gray-600">
                                                        Aufwand: {suggestion.implementation_effort === 'low' ? 'Niedrig' : 
                                                                  suggestion.implementation_effort === 'medium' ? 'Mittel' : 'Hoch'}
                                                    </span>
                                                    <span className="text-gray-600">Priorität: {suggestion.priority}/5</span>
                                                </div>
                                            </div>
                                        ))}
                                </CardContent>
                            )}
                        </Card>
                    )}

                    {/* Langfristige Empfehlungen */}
                    {analysis.ai_analysis.long_term_recommendations?.length > 0 && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-purple-600" />
                                    Langfristige Empfehlungen
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {analysis.ai_analysis.long_term_recommendations.map((rec, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm">
                                            <span className="text-purple-600 mt-0.5">•</span>
                                            <span>{rec}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    )}
                </>
            )}
        </div>
    );
}