import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { 
    ShieldAlert, Loader2, AlertTriangle, Clock, DollarSign, 
    Users, Target, Link2, FileText, MessageSquare, ChevronDown, ChevronUp,
    Lightbulb, ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';

const categoryIcons = {
    schedule: Clock,
    budget: DollarSign,
    resource: Users,
    quality: Target,
    dependency: Link2,
    scope: FileText,
    communication: MessageSquare
};

const categoryLabels = {
    schedule: 'Zeitplan',
    budget: 'Budget',
    resource: 'Ressourcen',
    quality: 'Qualität',
    dependency: 'Abhängigkeiten',
    scope: 'Umfang',
    communication: 'Kommunikation'
};

const severityColors = {
    low: 'bg-green-100 text-green-800 border-green-300',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    high: 'bg-orange-100 text-orange-800 border-orange-300',
    critical: 'bg-red-100 text-red-800 border-red-300'
};

const probabilityLabels = {
    low: 'Niedrig',
    medium: 'Mittel',
    high: 'Hoch'
};

export default function AIRiskAnalyzer() {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState(null);
    const [selectedProject, setSelectedProject] = useState('all');
    const [expandedRisks, setExpandedRisks] = useState({});

    const { data: projects = [] } = useQuery({
        queryKey: ['projects'],
        queryFn: () => base44.entities.Project.list()
    });

    const activeProjects = projects.filter(p => p.status === 'active' || p.status === 'planning');

    const handleAnalyze = async () => {
        setIsAnalyzing(true);
        setAnalysis(null);

        try {
            const response = await base44.functions.invoke('analyzeProjectRisks', {
                projectId: selectedProject !== 'all' ? selectedProject : null
            });

            if (response.data.success) {
                setAnalysis(response.data);
                toast.success('Risikoanalyse abgeschlossen');
            } else {
                toast.error('Fehler bei der Analyse');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Fehler bei der Risikoanalyse');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const toggleRisk = (riskId) => {
        setExpandedRisks(prev => ({
            ...prev,
            [riskId]: !prev[riskId]
        }));
    };

    const getRiskScore = (severity, probability) => {
        const severityScore = { low: 1, medium: 2, high: 3, critical: 4 };
        const probabilityScore = { low: 1, medium: 2, high: 3 };
        return severityScore[severity] * probabilityScore[probability];
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ShieldAlert className="w-5 h-5 text-red-600" />
                        KI-Risikoanalyse
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-gray-600">
                        Lassen Sie die KI proaktiv potenzielle Projektrisiken identifizieren, bewerten und 
                        Minderungsstrategien vorschlagen.
                    </p>

                    <div className="flex gap-3">
                        <Select value={selectedProject} onValueChange={setSelectedProject}>
                            <SelectTrigger className="w-64">
                                <SelectValue placeholder="Projekt auswählen" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Alle aktiven Projekte</SelectItem>
                                {activeProjects.map(p => (
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Button 
                            onClick={handleAnalyze} 
                            disabled={isAnalyzing}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {isAnalyzing ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Analysiere Risiken...
                                </>
                            ) : (
                                <>
                                    <ShieldAlert className="w-4 h-4 mr-2" />
                                    Risiken analysieren
                                </>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {analysis && (
                <>
                    {/* Gesamtrisiko-Übersicht */}
                    <Card className={`border-2 ${severityColors[analysis.risk_analysis.overall_risk_level]}`}>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-lg font-semibold">Gesamtrisikobewertung</h3>
                                    <p className="text-sm text-gray-600">{analysis.risk_analysis.summary}</p>
                                </div>
                                <Badge className={`text-lg px-4 py-2 ${severityColors[analysis.risk_analysis.overall_risk_level]}`}>
                                    {analysis.risk_analysis.overall_risk_level.toUpperCase()}
                                </Badge>
                            </div>

                            <div className="grid grid-cols-4 gap-4 mt-4">
                                {['critical', 'high', 'medium', 'low'].map(severity => {
                                    const count = analysis.risk_analysis.risks.filter(r => r.severity === severity).length;
                                    return (
                                        <div key={severity} className={`p-3 rounded-lg border ${severityColors[severity]}`}>
                                            <p className="text-2xl font-bold">{count}</p>
                                            <p className="text-sm capitalize">{severity}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Sofortige Maßnahmen */}
                    {analysis.risk_analysis.immediate_actions?.length > 0 && (
                        <Card className="border-orange-200 bg-orange-50">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-orange-900 flex items-center gap-2 text-base">
                                    <AlertTriangle className="w-5 h-5" />
                                    Sofortige Maßnahmen erforderlich
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {analysis.risk_analysis.immediate_actions.map((action, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-orange-800">
                                            <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                            <span>{action}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    )}

                    {/* Risiko-Liste */}
                    <div className="space-y-3">
                        <h3 className="font-semibold text-lg">Identifizierte Risiken ({analysis.risk_analysis.risks.length})</h3>
                        
                        {analysis.risk_analysis.risks
                            .sort((a, b) => b.priority - a.priority)
                            .map((risk, idx) => {
                                const CategoryIcon = categoryIcons[risk.category] || AlertTriangle;
                                const isExpanded = expandedRisks[risk.id || idx];
                                const riskScore = getRiskScore(risk.severity, risk.probability);

                                return (
                                    <Card key={risk.id || idx} className="overflow-hidden">
                                        <div 
                                            className="p-4 cursor-pointer hover:bg-gray-50"
                                            onClick={() => toggleRisk(risk.id || idx)}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex items-start gap-3 flex-1">
                                                    <div className={`p-2 rounded-lg ${severityColors[risk.severity]}`}>
                                                        <CategoryIcon className="w-5 h-5" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <h4 className="font-semibold">{risk.title}</h4>
                                                            <Badge variant="outline" className="text-xs">
                                                                {risk.project_name}
                                                            </Badge>
                                                        </div>
                                                        <p className="text-sm text-gray-600">{risk.description}</p>
                                                        <div className="flex items-center gap-3 mt-2">
                                                            <Badge className={severityColors[risk.severity]}>
                                                                Schwere: {risk.severity}
                                                            </Badge>
                                                            <Badge variant="outline">
                                                                Wahrscheinlichkeit: {probabilityLabels[risk.probability]}
                                                            </Badge>
                                                            <Badge variant="outline" className="bg-gray-100">
                                                                {categoryLabels[risk.category]}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="text-right">
                                                        <p className="text-xs text-gray-500">Risiko-Score</p>
                                                        <p className="text-xl font-bold">{riskScore}/12</p>
                                                    </div>
                                                    {isExpanded ? (
                                                        <ChevronUp className="w-5 h-5 text-gray-400" />
                                                    ) : (
                                                        <ChevronDown className="w-5 h-5 text-gray-400" />
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {isExpanded && (
                                            <div className="px-4 pb-4 border-t bg-gray-50">
                                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
                                                    <div className="p-3 bg-white rounded-lg border">
                                                        <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                                                            <AlertTriangle className="w-4 h-4 text-orange-600" />
                                                            Auswirkungen
                                                        </h5>
                                                        <p className="text-sm text-gray-700">{risk.impact}</p>
                                                    </div>

                                                    <div className="p-3 bg-white rounded-lg border">
                                                        <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                                                            <ShieldAlert className="w-4 h-4 text-blue-600" />
                                                            Minderungsstrategien
                                                        </h5>
                                                        <ul className="space-y-1">
                                                            {risk.mitigation_strategies?.map((strategy, sIdx) => (
                                                                <li key={sIdx} className="text-sm text-gray-700 flex items-start gap-2">
                                                                    <span className="text-blue-600">•</span>
                                                                    <span>{strategy}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </div>

                                                {risk.recommended_actions?.length > 0 && (
                                                    <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                                                        <h5 className="font-semibold text-sm mb-2 flex items-center gap-2 text-green-800">
                                                            <Lightbulb className="w-4 h-4" />
                                                            Empfohlene Maßnahmen
                                                        </h5>
                                                        <ul className="space-y-1">
                                                            {risk.recommended_actions.map((action, aIdx) => (
                                                                <li key={aIdx} className="text-sm text-green-800 flex items-start gap-2">
                                                                    <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                                                    <span>{action}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </Card>
                                );
                            })}
                    </div>
                </>
            )}
        </div>
    );
}