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
            : await base44.entities.Project.filter({ status: 'active' });
        
        const tasks = await base44.entities.Task.list('-created_date', 1000);
        const timeEntries = await base44.entities.TimeEntry.list('-start_time', 2000);
        const users = await base44.entities.User.list();
        const teamMembers = await base44.entities.TeamMember.list();

        // Projektspezifische Analysen
        const projectAnalyses = projects.map(project => {
            const projectTasks = tasks.filter(t => t.project_id === project.id);
            const projectTimeEntries = timeEntries.filter(e => e.project_id === project.id);
            
            // Task-Metriken
            const totalTasks = projectTasks.length;
            const completedTasks = projectTasks.filter(t => t.status === 'done').length;
            const blockedTasks = projectTasks.filter(t => t.status === 'blocked').length;
            const overdueTasks = projectTasks.filter(t => {
                if (!t.due_date) return false;
                return new Date(t.due_date) < new Date() && t.status !== 'done';
            }).length;
            const criticalTasks = projectTasks.filter(t => t.priority === 'critical' || t.priority === 'urgent').length;

            // Zeit-Metriken
            const totalHoursTracked = projectTimeEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
            const estimatedHours = project.estimated_hours || 0;
            const budgetUsage = estimatedHours > 0 ? (totalHoursTracked / estimatedHours) * 100 : 0;

            // Zeitplan-Analyse
            const daysUntilDeadline = project.end_date 
                ? Math.ceil((new Date(project.end_date) - new Date()) / (1000 * 60 * 60 * 24))
                : null;
            const progressRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

            // Team-Auslastung
            const assignedUsers = [...new Set(projectTasks.map(t => t.assigned_to_email).filter(Boolean))];

            return {
                project_id: project.id,
                project_name: project.name,
                status: project.status,
                metrics: {
                    totalTasks,
                    completedTasks,
                    blockedTasks,
                    overdueTasks,
                    criticalTasks,
                    completionRate: progressRate.toFixed(1),
                    totalHoursTracked: totalHoursTracked.toFixed(1),
                    estimatedHours,
                    budgetUsage: budgetUsage.toFixed(1),
                    daysUntilDeadline,
                    assignedUsers: assignedUsers.length,
                    progress: project.progress || 0
                }
            };
        });

        // AI-Risikoanalyse
        const prompt = `Du bist ein erfahrener Projektmanagement-Experte und Risikoanalyst. Analysiere die folgenden Projektdaten und identifiziere proaktiv alle potenziellen Risiken.

PROJEKTDATEN:
${projectAnalyses.map(p => `
Projekt: ${p.project_name} (Status: ${p.status})
- Tasks: ${p.metrics.completedTasks}/${p.metrics.totalTasks} erledigt (${p.metrics.completionRate}%)
- Überfällige Tasks: ${p.metrics.overdueTasks}
- Blockierte Tasks: ${p.metrics.blockedTasks}
- Kritische/Dringende Tasks: ${p.metrics.criticalTasks}
- Zeitverbrauch: ${p.metrics.totalHoursTracked}h von ${p.metrics.estimatedHours}h geschätzt (${p.metrics.budgetUsage}%)
- Tage bis Deadline: ${p.metrics.daysUntilDeadline !== null ? p.metrics.daysUntilDeadline : 'keine Deadline'}
- Aktueller Fortschritt: ${p.metrics.progress}%
- Zugewiesene Teammitglieder: ${p.metrics.assignedUsers}
`).join('\n')}

TEAMGRÖSSE: ${users.length} Benutzer gesamt

Analysiere diese Daten und identifiziere:
1. Alle potenziellen Risiken (Zeitplan, Budget, Ressourcen, Qualität, Abhängigkeiten)
2. Bewerte jedes Risiko nach Schwere (low/medium/high/critical) und Wahrscheinlichkeit (low/medium/high)
3. Erkläre die Auswirkungen jedes Risikos
4. Schlage konkrete Minderungsstrategien vor
5. Priorisiere die Risiken nach Dringlichkeit`;

        const aiResponse = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    overall_risk_level: {
                        type: "string",
                        enum: ["low", "medium", "high", "critical"]
                    },
                    summary: { type: "string" },
                    risks: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                id: { type: "string" },
                                project_name: { type: "string" },
                                category: {
                                    type: "string",
                                    enum: ["schedule", "budget", "resource", "quality", "dependency", "scope", "communication"]
                                },
                                title: { type: "string" },
                                description: { type: "string" },
                                severity: {
                                    type: "string",
                                    enum: ["low", "medium", "high", "critical"]
                                },
                                probability: {
                                    type: "string",
                                    enum: ["low", "medium", "high"]
                                },
                                impact: { type: "string" },
                                mitigation_strategies: {
                                    type: "array",
                                    items: { type: "string" }
                                },
                                recommended_actions: {
                                    type: "array",
                                    items: { type: "string" }
                                },
                                priority: {
                                    type: "integer",
                                    minimum: 1,
                                    maximum: 10
                                }
                            }
                        }
                    },
                    immediate_actions: {
                        type: "array",
                        items: { type: "string" }
                    }
                }
            }
        });

        return Response.json({
            success: true,
            project_analyses: projectAnalyses,
            risk_analysis: aiResponse,
            analyzed_at: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error analyzing project risks:', error);
        return Response.json({ 
            error: error.message || 'Failed to analyze project risks' 
        }, { status: 500 });
    }
});