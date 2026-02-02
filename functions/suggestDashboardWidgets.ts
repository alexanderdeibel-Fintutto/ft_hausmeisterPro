import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Benutzer-Aktivitätsdaten sammeln
        const [timeEntries, tasks, projects, taskAssignments, dashboardConfigs] = await Promise.all([
            base44.entities.TimeEntry.filter({ user_email: user.email }, '-start_time', 100),
            base44.entities.Task.list('-created_date', 500),
            base44.entities.Project.list(),
            base44.entities.TaskAssignment.filter({ assigned_to_email: user.email }),
            base44.entities.DashboardConfig.filter({ user_email: user.email })
        ]);

        // Benutzer-Kontext analysieren
        const userTasks = tasks.filter(t => 
            taskAssignments.some(a => a.task_id === t.id)
        );
        const userProjects = [...new Set(timeEntries.map(e => e.project_id))];
        const completedTasks = userTasks.filter(t => t.status === 'done');
        const overdueTasks = userTasks.filter(t => 
            t.due_date && new Date(t.due_date) < new Date() && t.status !== 'done'
        );

        const userStats = {
            total_tasks: userTasks.length,
            completed_tasks: completedTasks.length,
            overdue_tasks: overdueTasks.length,
            total_hours: timeEntries.reduce((sum, e) => sum + e.duration_minutes / 60, 0).toFixed(1),
            projects_involved: userProjects.length,
            avg_completion_rate: userTasks.length > 0 
                ? ((completedTasks.length / userTasks.length) * 100).toFixed(1) 
                : 0,
            user_role: user.role
        };

        // Aktuelle Widget-Nutzung
        const currentWidgets = dashboardConfigs.length > 0 
            ? dashboardConfigs[0].widgets || []
            : [];
        const currentWidgetTypes = currentWidgets.map(w => w.type);

        // KI-Analyse für personalisierte Vorschläge
        const prompt = `Du bist ein UX-Experte und Performance-Analyst. Analysiere das Benutzerprofil und schlage personalisierte Dashboard-Widgets vor.

BENUTZERPROFIL:
- Rolle: ${userStats.user_role}
- Gesamt-Tasks: ${userStats.total_tasks} (${userStats.completed_tasks} erledigt, ${userStats.overdue_tasks} überfällig)
- Abschlussrate: ${userStats.avg_completion_rate}%
- Arbeitsstunden (letzte Zeit): ${userStats.total_hours}h
- Beteiligte Projekte: ${userStats.projects_involved}

AKTUELL GENUTZTE WIDGETS:
${currentWidgetTypes.length > 0 ? currentWidgetTypes.join(', ') : 'Keine'}

VERFÜGBARE WIDGET-TYPEN:
- metrics_overview: Übersicht wichtiger Metriken
- leaderboard_completion: Top Performer nach Abschlussrate
- leaderboard_tasks: Top Performer nach erledigten Tasks
- leaderboard_ontime: Top Performer nach Pünktlichkeit
- leaderboard_highpriority: Top Performer nach High-Priority Tasks
- project_performance: Projekt-Performance Übersicht
- user_performance: Individuelle Benutzer-Performance
- team_health: Team-Gesundheits-Status
- risk_alerts: Risikowarnungen
- ai_insights: KI-generierte Insights
- time_distribution: Zeitverteilung Visualisierung
- task_status_chart: Task-Status Chart

Analysiere:
1. Welche Widgets sind für diese Benutzerrolle und -aktivität am relevantesten?
2. Welche Widgets fehlen noch, die hilfreich wären?
3. Welche Priorität hat jedes vorgeschlagene Widget?
4. Warum ist jedes Widget für diesen Benutzer relevant?`;

        const aiResponse = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    user_profile_summary: { type: "string" },
                    recommended_widgets: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                widget_type: { type: "string" },
                                priority: { type: "integer", minimum: 1, maximum: 5 },
                                reason: { type: "string" },
                                suggested_position: {
                                    type: "object",
                                    properties: {
                                        x: { type: "integer" },
                                        y: { type: "integer" },
                                        width: { type: "integer" },
                                        height: { type: "integer" }
                                    }
                                },
                                config_suggestions: { type: "object" }
                            }
                        }
                    },
                    layout_recommendations: {
                        type: "array",
                        items: { type: "string" }
                    },
                    personalization_tips: {
                        type: "array",
                        items: { type: "string" }
                    }
                }
            }
        });

        return Response.json({
            success: true,
            user_stats: userStats,
            current_widgets: currentWidgetTypes,
            ai_suggestions: aiResponse,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error suggesting widgets:', error);
        return Response.json({ 
            error: error.message || 'Failed to suggest widgets' 
        }, { status: 500 });
    }
});