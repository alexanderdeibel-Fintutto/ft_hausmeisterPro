import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Brain, TrendingUp, AlertTriangle, Target, Zap, Lightbulb, Clock, Activity, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

export default function TimePatternInsights() {
    const [selectedProject, setSelectedProject] = useState('all');
    const [selectedUser, setSelectedUser] = useState('all');
    const [analyzing, setAnalyzing] = useState(false);
    const [analysisData, setAnalysisData] = useState(null);

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const { data: users = [] } = useQuery({
        queryKey: ['users'],
        queryFn: () => base44.entities.User.list()
    });

    const analyzePatterns = async () => {
        setAnalyzing(true);
        try {
            const { data } = await base44.functions.invoke('analyzeTimePatterns', {
                projectId: selectedProject,
                userId: selectedUser,
                dateRange: {
                    start: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
                    end: new Date().toISOString()
                }
            });
            setAnalysisData(data);
        } catch (error) {
            console.error('Pattern analysis error:', error);
        } finally {
            setAnalyzing(false);
        }
    };

    const impactColors = {
        positive: 'text-green-700 bg-green-100',
        neutral: 'text-blue-700 bg-blue-100',
        negative: 'text-red-700 bg-red-100'
    };

    const severityColors = {
        low: 'text-yellow-700 bg-yellow-100',
        medium: 'text-orange-700 bg-orange-100',
        high: 'text-red-700 bg-red-100'
    };

    const accuracyColors = {
        excellent: 'text-green-700 bg-green-100',
        good: 'text-blue-700 bg-blue-100',
        fair: 'text-yellow-700 bg-yellow-100',
        poor: 'text-red-700 bg-red-100'
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Brain className="w-6 h-6 text-purple-600" />
                        KI-gestützte Mustererkennung & Optimierung
                    </CardTitle>
                    <CardDescription>
                        Automatische Analyse von Arbeitsmustern, Effizienz und Optimierungspotential
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-4 mb-6">
                        <div className="flex-1">
                            <Select value={selectedProject} onValueChange={setSelectedProject}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Projekt auswählen" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Alle Projekte</SelectItem>
                                    {projects.map(p => (
                                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex-1">
                            <Select value={selectedUser} onValueChange={setSelectedUser}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Benutzer auswählen" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Alle Benutzer</SelectItem>
                                    {users.map(u => (
                                        <SelectItem key={u.id} value={u.email}>{u.full_name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <Button onClick={analyzePatterns} disabled={analyzing}>
                            {analyzing ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Analysiere...
                                </>
                            ) : (
                                <>
                                    <Brain className="w-4 h-4 mr-2" />
                                    Muster analysieren
                                </>
                            )}
                        </Button>
                    </div>

                    {!analysisData && !analyzing && (
                        <div className="text-center py-12 text-gray-500">
                            <Brain className="w-16 h-16 mx-auto mb-4 opacity-30" />
                            <p className="text-lg font-medium mb-2">Keine Analyse vorhanden</p>
                            <p className="text-sm">Starten Sie eine Musteranalyse, um Einblicke zu erhalten</p>
                        </div>
                    )}

                    {analysisData && (
                        <div className="space-y-6">
                            {/* Effizienz-Score */}
                            <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white">
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h3 className="text-lg font-semibold">Gesamt-Effizienz-Score</h3>
                                            <p className="text-sm text-gray-600">{analysisData.ai_analysis.summary}</p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-4xl font-bold text-purple-600">
                                                {analysisData.ai_analysis.overall_efficiency_score}
                                            </div>
                                            <div className="text-sm text-gray-500">von 100</div>
                                        </div>
                                    </div>
                                    <Progress value={analysisData.ai_analysis.overall_efficiency_score} className="h-3" />
                                </CardContent>
                            </Card>

                            {/* Key Statistics */}
                            <div className="grid grid-cols-4 gap-4">
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="flex items-center gap-3">
                                            <Clock className="w-8 h-8 text-blue-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Gesamt Stunden</p>
                                                <p className="text-2xl font-bold">{analysisData.statistics.total_hours}h</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="flex items-center gap-3">
                                            <Activity className="w-8 h-8 text-green-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Einträge</p>
                                                <p className="text-2xl font-bold">{analysisData.statistics.total_entries}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="flex items-center gap-3">
                                            <Zap className="w-8 h-8 text-yellow-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Kurze Sessions</p>
                                                <p className="text-2xl font-bold">{analysisData.statistics.short_sessions}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="flex items-center gap-3">
                                            <AlertTriangle className="w-8 h-8 text-orange-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Lange Sessions</p>
                                                <p className="text-2xl font-bold">{analysisData.statistics.long_sessions}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Key Insights */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Lightbulb className="w-5 h-5 text-yellow-600" />
                                        Wichtigste Erkenntnisse
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid gap-2">
                                        {analysisData.ai_analysis.key_insights?.map((insight, idx) => (
                                            <div key={idx} className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                                                <Zap className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                                                <p className="text-sm">{insight}</p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Time Patterns */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <TrendingUp className="w-5 h-5 text-blue-600" />
                                        Erkannte Zeitmuster
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {analysisData.ai_analysis.time_patterns?.map((pattern, idx) => (
                                            <div key={idx} className="border rounded-lg p-4">
                                                <div className="flex items-start justify-between mb-2">
                                                    <div className="flex-1">
                                                        <h4 className="font-semibold">{pattern.pattern_type}</h4>
                                                        <p className="text-sm text-gray-600 mt-1">{pattern.description}</p>
                                                    </div>
                                                    <Badge className={impactColors[pattern.impact]}>
                                                        {pattern.impact === 'positive' ? '✓ Positiv' : pattern.impact === 'negative' ? '✗ Negativ' : '○ Neutral'}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-gray-500 mt-2 bg-gray-50 p-2 rounded">{pattern.details}</p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Visualizations */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Top 5 Projekte nach Zeitaufwand</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ResponsiveContainer width="100%" height={250}>
                                            <BarChart data={analysisData.statistics.top_projects}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="project_name" angle={-20} textAnchor="end" height={80} fontSize={11} />
                                                <YAxis />
                                                <Tooltip />
                                                <Bar dataKey="total_hours" name="Stunden" fill="#3b82f6" />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle>Wochentagsverteilung</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ResponsiveContainer width="100%" height={250}>
                                            <LineChart data={analysisData.statistics.weekday_distribution}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="day" />
                                                <YAxis />
                                                <Tooltip />
                                                <Legend />
                                                <Line type="monotone" dataKey="hours" name="Stunden" stroke="#10b981" strokeWidth={2} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Anomalies & Inefficiencies */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <AlertTriangle className="w-5 h-5 text-orange-600" />
                                            Erkannte Anomalien
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            {analysisData.ai_analysis.anomalies?.map((anomaly, idx) => (
                                                <div key={idx} className="border rounded-lg p-3">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <h4 className="font-semibold text-sm">{anomaly.anomaly_type}</h4>
                                                        <Badge className={severityColors[anomaly.severity]}>
                                                            {anomaly.severity}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-xs text-gray-600 mb-2">{anomaly.description}</p>
                                                    <div className="bg-gray-50 p-2 rounded text-xs">
                                                        <span className="font-medium">Betroffene Items:</span> {anomaly.affected_items}
                                                    </div>
                                                    <div className="mt-2 bg-blue-50 p-2 rounded text-xs">
                                                        <span className="font-medium text-blue-700">Empfehlung:</span> {anomaly.recommended_action}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Target className="w-5 h-5 text-red-600" />
                                            Ineffizienzen & Zeitfresser
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            {analysisData.ai_analysis.inefficiencies?.map((inefficiency, idx) => (
                                                <div key={idx} className="border rounded-lg p-3 bg-red-50 border-red-200">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <h4 className="font-semibold text-sm text-red-900">{inefficiency.title}</h4>
                                                        <Badge variant="outline" className="text-red-700 border-red-300">
                                                            {inefficiency.estimated_time_waste}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-xs text-red-800 mb-2">{inefficiency.description}</p>
                                                    <div className="bg-white p-2 rounded text-xs border border-red-200">
                                                        <span className="font-medium text-green-700">Lösungsvorschlag:</span> {inefficiency.fix_suggestion}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Estimation Accuracy */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Target className="w-5 h-5 text-purple-600" />
                                        Schätzungsgenauigkeit
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="mb-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-medium">Gesamtbewertung:</span>
                                            <Badge className={accuracyColors[analysisData.ai_analysis.estimation_accuracy?.overall_accuracy || 'fair']}>
                                                {(analysisData.ai_analysis.estimation_accuracy?.overall_accuracy || 'fair').toUpperCase()}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                        <div>
                                            <h4 className="font-semibold text-sm mb-2">Häufige Probleme:</h4>
                                            <ul className="space-y-1">
                                                {analysisData.ai_analysis.estimation_accuracy?.common_issues?.map((issue, idx) => (
                                                    <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                                                        <span className="text-red-500 font-bold">•</span>
                                                        {issue}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-sm mb-2">Verbesserungstipps:</h4>
                                            <ul className="space-y-1">
                                                {analysisData.ai_analysis.estimation_accuracy?.improvement_tips?.map((tip, idx) => (
                                                    <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                                                        <span className="text-green-500 font-bold">✓</span>
                                                        {tip}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Optimization Recommendations */}
                            <Card className="border-2 border-green-200">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Zap className="w-5 h-5 text-green-600" />
                                        Optimierungsempfehlungen
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {analysisData.ai_analysis.optimization_recommendations
                                            ?.sort((a, b) => b.priority - a.priority)
                                            .map((rec, idx) => (
                                                <div key={idx} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                                                    <div className="flex items-start justify-between mb-2">
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <Badge variant="outline">{rec.category}</Badge>
                                                                <div className="flex gap-0.5">
                                                                    {[...Array(5)].map((_, i) => (
                                                                        <div
                                                                            key={i}
                                                                            className={`w-2 h-2 rounded-full ${
                                                                                i < rec.priority ? 'bg-green-500' : 'bg-gray-300'
                                                                            }`}
                                                                        />
                                                                    ))}
                                                                </div>
                                                            </div>
                                                            <h4 className="font-semibold">{rec.title}</h4>
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-gray-700 mb-2">{rec.description}</p>
                                                    <div className="bg-green-50 p-2 rounded text-sm border border-green-200">
                                                        <span className="font-medium text-green-700">Erwarteter Nutzen:</span> {rec.expected_benefit}
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}