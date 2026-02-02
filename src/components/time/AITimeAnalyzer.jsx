import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { 
    Clock, Loader2, TrendingUp, TrendingDown, AlertTriangle, 
    Lightbulb, Target, Activity, ChevronDown, ChevronUp, Zap
} from 'lucide-react';
import { toast } from 'sonner';

const impactColors = {
    positive: 'bg-green-100 text-green-800 border-green-300',
    neutral: 'bg-gray-100 text-gray-800 border-gray-300',
    negative: 'bg-red-100 text-red-800 border-red-300'
};

const severityColors = {
    low: 'bg-blue-100 text-blue-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800'
};

const accuracyColors = {
    excellent: 'text-green-600',
    good: 'text-blue-600',
    fair: 'text-yellow-600',
    poor: 'text-red-600'
};

export default function AITimeAnalyzer() {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState(null);
    const [selectedProject, setSelectedProject] = useState('all');
    const [selectedUser, setSelectedUser] = useState('all');
    const [expandedSections, setExpandedSections] = useState({ 
        patterns: true, 
        anomalies: true, 
        inefficiencies: true,
        recommendations: true 
    });

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const { data: users = [] } = useQuery({
        queryKey: ['users'],
        queryFn: () => base44.entities.User.list()
    });

    const handleAnalyze = async () => {
        setIsAnalyzing(true);
        setAnalysis(null);

        try {
            const response = await base44.functions.invoke('analyzeTimePatterns', {
                projectId: selectedProject !== 'all' ? selectedProject : null,
                userId: selectedUser !== 'all' ? selectedUser : null,
                dateRange: null // Letzten 30 Tage
            });

            if (response.data.success) {
                setAnalysis(response.data);
                toast.success('Zeitanalyse abgeschlossen');
            } else {
                toast.error('Fehler bei der Analyse');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Fehler bei der Zeitanalyse');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const toggleSection = (section) => {
        setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Activity className="w-5 h-5 text-blue-600" />
                        KI-Zeitanalyse
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-gray-600">
                        Lassen Sie die KI Muster und Anomalien in Ihrer Zeiterfassung erkennen und 
                        erhalten Sie Empfehlungen zur Optimierung.
                    </p>

                    <div className="flex gap-3 flex-wrap">
                        <Select value={selectedProject} onValueChange={setSelectedProject}>
                            <SelectTrigger className="w-48">
                                <SelectValue placeholder="Projekt" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Alle Projekte</SelectItem>
                                {projects.map(p => (
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={selectedUser} onValueChange={setSelectedUser}>
                            <SelectTrigger className="w-48">
                                <SelectValue placeholder="Benutzer" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Alle Benutzer</SelectItem>
                                {users.map(u => (
                                    <SelectItem key={u.id} value={u.email}>{u.full_name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Button 
                            onClick={handleAnalyze} 
                            disabled={isAnalyzing}
                            className="bg-blue-600 hover:bg-blue-700"
                        >
                            {isAnalyzing ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Analysiere...
                                </>
                            ) : (
                                <>
                                    <Activity className="w-4 h-4 mr-2" />
                                    Zeit analysieren
                                </>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {analysis && (
                <>
                    {/* Effizienz-Score */}
                    <Card className="border-2 border-blue-200">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold flex items-center gap-2">
                                        <Zap className="w-5 h-5 text-blue-600" />
                                        Effizienz-Score
                                    </h3>
                                    <p className="text-sm text-gray-600 mt-1">{analysis.ai_analysis.summary}</p>
                                </div>
                                <div className="text-center">
                                    <div className="text-4xl font-bold text-blue-600">
                                        {analysis.ai_analysis.overall_efficiency_score}
                                    </div>
                                    <div className="text-sm text-gray-500">von 100</div>
                                </div>
                            </div>
                            <Progress value={analysis.ai_analysis.overall_efficiency_score} className="h-3" />
                        </CardContent>
                    </Card>

                    {/* Statistik-Übersicht */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Card>
                            <CardContent className="pt-6">
                                <p className="text-sm text-gray-500">Einträge</p>
                                <p className="text-2xl font-bold">{analysis.statistics.total_entries}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <p className="text-sm text-gray-500">Gesamtstunden</p>
                                <p className="text-2xl font-bold">{analysis.statistics.total_hours}h</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <p className="text-sm text-gray-500">Kurze Sessions</p>
                                <p className="text-2xl font-bold text-orange-600">{analysis.statistics.short_sessions}</p>
                                <p className="text-xs text-gray-500">&lt;15min</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <p className="text-sm text-gray-500">Lange Sessions</p>
                                <p className="text-2xl font-bold text-purple-600">{analysis.statistics.long_sessions}</p>
                                <p className="text-xs text-gray-500">&gt;4h</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Wochentagsverteilung */}
                    {analysis.statistics.weekday_distribution?.length > 0 && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base">Zeitverteilung nach Wochentag</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={200}>
                                    <BarChart data={analysis.statistics.weekday_distribution}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="day" fontSize={12} />
                                        <YAxis fontSize={12} />
                                        <Tooltip />
                                        <Bar dataKey="hours" fill="#3b82f6" name="Stunden" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}

                    {/* Schlüsselerkenntnisse */}
                    {analysis.ai_analysis.key_insights?.length > 0 && (
                        <Card className="bg-blue-50 border-blue-200">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base text-blue-900 flex items-center gap-2">
                                    <Lightbulb className="w-5 h-5" />
                                    Schlüsselerkenntnisse
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {analysis.ai_analysis.key_insights.map((insight, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-blue-900">
                                            <span className="mt-0.5">💡</span>
                                            <span>{insight}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    )}

                    {/* Zeitmuster */}
                    {analysis.ai_analysis.time_patterns?.length > 0 && (
                        <Card>
                            <CardHeader 
                                className="cursor-pointer hover:bg-gray-50"
                                onClick={() => toggleSection('patterns')}
                            >
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <Target className="w-5 h-5 text-purple-600" />
                                        Erkannte Zeitmuster ({analysis.ai_analysis.time_patterns.length})
                                    </CardTitle>
                                    {expandedSections.patterns ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                </div>
                            </CardHeader>
                            {expandedSections.patterns && (
                                <CardContent className="space-y-3">
                                    {analysis.ai_analysis.time_patterns.map((pattern, idx) => (
                                        <div key={idx} className={`p-4 rounded-lg border ${impactColors[pattern.impact]}`}>
                                            <div className="flex items-start justify-between mb-2">
                                                <h4 className="font-semibold">{pattern.pattern_type}</h4>
                                                <Badge variant="outline" className={impactColors[pattern.impact]}>
                                                    {pattern.impact === 'positive' ? 'Positiv' : 
                                                     pattern.impact === 'neutral' ? 'Neutral' : 'Negativ'}
                                                </Badge>
                                            </div>
                                            <p className="text-sm mb-1">{pattern.description}</p>
                                            <p className="text-xs text-gray-600">{pattern.details}</p>
                                        </div>
                                    ))}
                                </CardContent>
                            )}
                        </Card>
                    )}

                    {/* Anomalien */}
                    {analysis.ai_analysis.anomalies?.length > 0 && (
                        <Card>
                            <CardHeader 
                                className="cursor-pointer hover:bg-gray-50"
                                onClick={() => toggleSection('anomalies')}
                            >
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <AlertTriangle className="w-5 h-5 text-orange-600" />
                                        Erkannte Anomalien ({analysis.ai_analysis.anomalies.length})
                                    </CardTitle>
                                    {expandedSections.anomalies ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                </div>
                            </CardHeader>
                            {expandedSections.anomalies && (
                                <CardContent className="space-y-3">
                                    {analysis.ai_analysis.anomalies.map((anomaly, idx) => (
                                        <div key={idx} className="p-4 border rounded-lg">
                                            <div className="flex items-start justify-between mb-2">
                                                <h4 className="font-semibold">{anomaly.anomaly_type}</h4>
                                                <Badge className={severityColors[anomaly.severity]}>
                                                    {anomaly.severity === 'high' ? 'Hoch' : 
                                                     anomaly.severity === 'medium' ? 'Mittel' : 'Niedrig'}
                                                </Badge>
                                            </div>
                                            <p className="text-sm mb-2">{anomaly.description}</p>
                                            <div className="text-xs space-y-1">
                                                <p className="text-gray-600"><strong>Betrifft:</strong> {anomaly.affected_items}</p>
                                                <p className="text-green-700"><strong>Empfehlung:</strong> {anomaly.recommended_action}</p>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            )}
                        </Card>
                    )}

                    {/* Ineffizienzen */}
                    {analysis.ai_analysis.inefficiencies?.length > 0 && (
                        <Card className="border-yellow-200">
                            <CardHeader 
                                className="cursor-pointer hover:bg-gray-50"
                                onClick={() => toggleSection('inefficiencies')}
                            >
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base flex items-center gap-2 text-yellow-900">
                                        <TrendingDown className="w-5 h-5 text-yellow-600" />
                                        Ineffizienzen ({analysis.ai_analysis.inefficiencies.length})
                                    </CardTitle>
                                    {expandedSections.inefficiencies ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                </div>
                            </CardHeader>
                            {expandedSections.inefficiencies && (
                                <CardContent className="space-y-3">
                                    {analysis.ai_analysis.inefficiencies.map((ineff, idx) => (
                                        <div key={idx} className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                                            <h4 className="font-semibold text-yellow-900 mb-1">{ineff.title}</h4>
                                            <p className="text-sm text-yellow-800 mb-2">{ineff.description}</p>
                                            <div className="flex items-center justify-between text-xs">
                                                <Badge className="bg-yellow-600 text-white">
                                                    ~{ineff.estimated_time_waste} Zeitverlust
                                                </Badge>
                                                <p className="text-green-700"><strong>Lösung:</strong> {ineff.fix_suggestion}</p>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            )}
                        </Card>
                    )}

                    {/* Schätzgenauigkeit */}
                    {analysis.ai_analysis.estimation_accuracy && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Target className="w-5 h-5 text-indigo-600" />
                                    Schätzgenauigkeit
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <span className="font-semibold">Gesamtgenauigkeit:</span>
                                    <Badge className={accuracyColors[analysis.ai_analysis.estimation_accuracy.overall_accuracy]}>
                                        {analysis.ai_analysis.estimation_accuracy.overall_accuracy === 'excellent' ? 'Ausgezeichnet' :
                                         analysis.ai_analysis.estimation_accuracy.overall_accuracy === 'good' ? 'Gut' :
                                         analysis.ai_analysis.estimation_accuracy.overall_accuracy === 'fair' ? 'Befriedigend' : 'Verbesserungswürdig'}
                                    </Badge>
                                </div>

                                {analysis.ai_analysis.estimation_accuracy.common_issues?.length > 0 && (
                                    <div>
                                        <h5 className="font-semibold text-sm mb-2">Häufige Probleme:</h5>
                                        <ul className="space-y-1">
                                            {analysis.ai_analysis.estimation_accuracy.common_issues.map((issue, idx) => (
                                                <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                                                    <span className="text-red-500">⚠</span>
                                                    <span>{issue}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {analysis.ai_analysis.estimation_accuracy.improvement_tips?.length > 0 && (
                                    <div>
                                        <h5 className="font-semibold text-sm mb-2">Verbesserungstipps:</h5>
                                        <ul className="space-y-1">
                                            {analysis.ai_analysis.estimation_accuracy.improvement_tips.map((tip, idx) => (
                                                <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                                                    <span className="text-green-500">✓</span>
                                                    <span>{tip}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {/* Optimierungsempfehlungen */}
                    {analysis.ai_analysis.optimization_recommendations?.length > 0 && (
                        <Card className="border-green-200">
                            <CardHeader 
                                className="cursor-pointer hover:bg-gray-50"
                                onClick={() => toggleSection('recommendations')}
                            >
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base flex items-center gap-2 text-green-800">
                                        <TrendingUp className="w-5 h-5 text-green-600" />
                                        Optimierungsempfehlungen ({analysis.ai_analysis.optimization_recommendations.length})
                                    </CardTitle>
                                    {expandedSections.recommendations ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                </div>
                            </CardHeader>
                            {expandedSections.recommendations && (
                                <CardContent className="space-y-3">
                                    {analysis.ai_analysis.optimization_recommendations
                                        .sort((a, b) => a.priority - b.priority)
                                        .map((rec, idx) => (
                                            <div key={idx} className="p-4 bg-green-50 rounded-lg border border-green-200">
                                                <div className="flex items-start justify-between mb-2">
                                                    <div>
                                                        <Badge variant="outline" className="text-xs mb-1">{rec.category}</Badge>
                                                        <h4 className="font-semibold text-green-900">{rec.title}</h4>
                                                    </div>
                                                    <Badge className="bg-green-600 text-white">
                                                        Priorität {rec.priority}/5
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-green-800 mb-2">{rec.description}</p>
                                                <p className="text-xs text-green-700">
                                                    <strong>Erwarteter Nutzen:</strong> {rec.expected_benefit}
                                                </p>
                                            </div>
                                        ))}
                                </CardContent>
                            )}
                        </Card>
                    )}
                </>
            )}
        </div>
    );
}