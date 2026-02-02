import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { projectId } = await req.json();

        // Daten sammeln
        const projects = projectId 
            ? [await base44.entities.Project.get(projectId)]
            : await base44.entities.Project.list();
        
        const timeEntries = await base44.entities.TimeEntry.list('-start_time', 3000);
        const tasks = await base44.entities.Task.list('-created_date', 1000);
        const phases = await base44.entities.ProjectPhase.list();
        const budgetAlerts = await base44.entities.BudgetAlert.list('-created_date', 100);

        // Projektanalysen berechnen
        const projectAnalyses = projects.map(project => {
            const projectTimeEntries = timeEntries.filter(e => e.project_id === project.id);
            const projectTasks = tasks.filter(t => t.project_id === project.id);
            const projectPhases = phases.filter(p => p.project_id === project.id);
            const projectAlerts = budgetAlerts.filter(a => a.project_id === project.id && !a.is_resolved);

            // Zeitbasierte Kosten
            const totalHours = projectTimeEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
            const hourlyRate = project.hourly_rate || 85;
            const actualCost = totalHours * hourlyRate;
            const totalBudget = project.total_budget || 0;
            const budgetUsagePercent = totalBudget > 0 ? (actualCost / totalBudget) * 100 : 0;

            // Fortschrittsanalyse
            const completedTasks = projectTasks.filter(t => t.status === 'done').length;
            const progressPercent = projectTasks.length > 0 ? (completedTasks / projectTasks.length) * 100 : 0;

            // Zeitliche Analyse
            const startDate = project.start_date ? new Date(project.start_date) : null;
            const endDate = project.end_date ? new Date(project.end_date) : null;
            const now = new Date();
            
            let timeElapsedPercent = 0;
            let daysRemaining = null;
            if (startDate && endDate) {
                const totalDuration = endDate - startDate;
                const elapsed = now - startDate;
                timeElapsedPercent = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
                daysRemaining = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
            }

            // Burn-Rate berechnen (letzte 30 Tage)
            const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            const recentEntries = projectTimeEntries.filter(e => new Date(e.start_time) >= thirtyDaysAgo);
            const recentHours = recentEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
            const dailyBurnRate = recentHours / 30;
            const monthlyCost = dailyBurnRate * 30 * hourlyRate;

            // Prognose
            const remainingBudget = totalBudget - actualCost;
            const projectedTotalCost = daysRemaining && dailyBurnRate > 0 
                ? actualCost + (dailyBurnRate * daysRemaining * hourlyRate)
                : actualCost;
            const projectedOverrun = projectedTotalCost - totalBudget;

            // Phasen-Analyse
            const phaseAnalysis = projectPhases.map(phase => {
                const phaseEntries = projectTimeEntries.filter(e => {
                    const entryDate = new Date(e.start_time);
                    return entryDate >= new Date(phase.start_date) && entryDate <= new Date(phase.end_date);
                });
                const phaseHours = phaseEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
                const phaseCost = phaseHours * hourlyRate;
                const phaseBudget = phase.budget || 0;
                return {
                    name: phase.name,
                    budget: phaseBudget,
                    actual: phaseCost,
                    usage: phaseBudget > 0 ? (phaseCost / phaseBudget) * 100 : 0,
                    status: phase.status
                };
            });

            return {
                project_id: project.id,
                project_name: project.name,
                status: project.status,
                metrics: {
                    totalBudget,
                    actualCost: Math.round(actualCost),
                    remainingBudget: Math.round(remainingBudget),
                    budgetUsagePercent: budgetUsagePercent.toFixed(1),
                    totalHours: totalHours.toFixed(1),
                    hourlyRate,
                    progressPercent: progressPercent.toFixed(1),
                    timeElapsedPercent: timeElapsedPercent.toFixed(1),
                    daysRemaining,
                    dailyBurnRate: dailyBurnRate.toFixed(2),
                    monthlyCost: Math.round(monthlyCost),
                    projectedTotalCost: Math.round(projectedTotalCost),
                    projectedOverrun: Math.round(projectedOverrun),
                    activeAlerts: projectAlerts.length
                },
                phases: phaseAnalysis
            };
        });

        // Historische Trends (letzte 6 Monate)
        const monthlyTrends = [];
        for (let i = 5; i >= 0; i--) {
            const monthStart = new Date(new Date().getFullYear(), new Date().getMonth() - i, 1);
            const monthEnd = new Date(new Date().getFullYear(), new Date().getMonth() - i + 1, 0);
            const monthEntries = timeEntries.filter(e => {
                const d = new Date(e.start_time);
                return d >= monthStart && d <= monthEnd;
            });
            const monthHours = monthEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
            monthlyTrends.push({
                month: monthStart.toLocaleDateString('de-DE', { month: 'short', year: '2-digit' }),
                hours: Math.round(monthHours),
                cost: Math.round(monthHours * 85)
            });
        }

        // AI-Analyse
        const prompt = `Du bist ein erfahrener Finanzanalyst und Projektcontroller. Analysiere die folgenden Budgetdaten und erstelle eine umfassende Optimierungsanalyse.

PROJEKTBUDGET-DATEN:
${projectAnalyses.map(p => `
Projekt: ${p.project_name} (Status: ${p.status})
- Gesamtbudget: ${p.metrics.totalBudget}€
- Aktuelle Kosten: ${p.metrics.actualCost}€ (${p.metrics.budgetUsagePercent}% verbraucht)
- Verbleibendes Budget: ${p.metrics.remainingBudget}€
- Geleistete Stunden: ${p.metrics.totalHours}h (Stundensatz: ${p.metrics.hourlyRate}€)
- Fortschritt: ${p.metrics.progressPercent}% Tasks erledigt
- Zeitlicher Fortschritt: ${p.metrics.timeElapsedPercent}% der Projektzeit verbraucht
- Verbleibende Tage: ${p.metrics.daysRemaining !== null ? p.metrics.daysRemaining : 'unbekannt'}
- Tägliche Burn-Rate: ${p.metrics.dailyBurnRate}h/Tag
- Monatliche Kosten: ${p.metrics.monthlyCost}€
- Prognostizierte Gesamtkosten: ${p.metrics.projectedTotalCost}€
- Prognostizierte Überschreitung: ${p.metrics.projectedOverrun}€
- Aktive Budget-Warnungen: ${p.metrics.activeAlerts}
${p.phases.length > 0 ? `Phasen:\n${p.phases.map(ph => `  - ${ph.name}: ${ph.actual}€/${ph.budget}€ (${ph.usage.toFixed(0)}%)`).join('\n')}` : ''}
`).join('\n')}

HISTORISCHE MONATSTRENDS:
${monthlyTrends.map(t => `${t.month}: ${t.hours}h / ${t.cost}€`).join('\n')}

Erstelle eine detaillierte Analyse mit:
1. Identifizierung von Budgetrisiken und Kostenschwankungen
2. Vorhersagen für zukünftige Ausgaben pro Projekt
3. Konkrete Sparvorschläge basierend auf den Daten
4. Priorisierte Handlungsempfehlungen
5. Zusammenfassung der kritischsten Punkte`;

        const aiResponse = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    overall_budget_health: {
                        type: "string",
                        enum: ["healthy", "at_risk", "critical"]
                    },
                    summary: { type: "string" },
                    budget_risks: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                project_name: { type: "string" },
                                risk_type: { type: "string" },
                                severity: { type: "string", enum: ["low", "medium", "high", "critical"] },
                                description: { type: "string" },
                                potential_impact: { type: "string" },
                                recommended_action: { type: "string" }
                            }
                        }
                    },
                    cost_forecasts: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                project_name: { type: "string" },
                                current_cost: { type: "number" },
                                projected_final_cost: { type: "number" },
                                budget: { type: "number" },
                                variance: { type: "number" },
                                variance_percent: { type: "number" },
                                confidence: { type: "string", enum: ["low", "medium", "high"] },
                                trend: { type: "string", enum: ["improving", "stable", "worsening"] }
                            }
                        }
                    },
                    cost_saving_suggestions: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                title: { type: "string" },
                                description: { type: "string" },
                                estimated_savings: { type: "string" },
                                implementation_effort: { type: "string", enum: ["low", "medium", "high"] },
                                priority: { type: "integer", minimum: 1, maximum: 5 }
                            }
                        }
                    },
                    immediate_actions: {
                        type: "array",
                        items: { type: "string" }
                    },
                    long_term_recommendations: {
                        type: "array",
                        items: { type: "string" }
                    }
                }
            }
        });

        return Response.json({
            success: true,
            project_analyses: projectAnalyses,
            monthly_trends: monthlyTrends,
            ai_analysis: aiResponse,
            analyzed_at: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error analyzing budget optimization:', error);
        return Response.json({ 
            error: error.message || 'Failed to analyze budget' 
        }, { status: 500 });
    }
});