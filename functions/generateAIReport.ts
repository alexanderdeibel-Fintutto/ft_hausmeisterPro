import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { description } = await req.json();

        if (!description) {
            return Response.json({ error: 'description is required' }, { status: 400 });
        }

        // Verfügbare Daten sammeln
        const projects = await base44.entities.Project.list();
        const tasks = await base44.entities.Task.list('-created_date', 500);
        const timeEntries = await base44.entities.TimeEntry.list('-start_time', 1000);
        const users = await base44.entities.User.list();

        const dataContext = {
            projects_count: projects.length,
            tasks_count: tasks.length,
            time_entries_count: timeEntries.length,
            users_count: users.length,
            available_metrics: [
                'total_tasks', 'completed_tasks', 'task_completion_rate',
                'total_hours', 'total_cost', 'total_revenue', 'profit', 'profit_margin',
                'project_count', 'user_count', 'avg_task_duration',
                'tasks_by_priority', 'tasks_by_status', 'time_by_project',
                'budget_usage', 'user_productivity', 'project_progress'
            ],
            available_dimensions: ['project', 'user', 'team', 'priority', 'status', 'date', 'week', 'month']
        };

        // AI-Prompt für Report-Struktur
        const prompt = `Du bist ein intelligenter Report-Generator für ein Projektmanagement-System. Ein Benutzer möchte einen Report erstellen und beschreibt ihn wie folgt:

"${description}"

Verfügbare Daten:
- ${dataContext.projects_count} Projekte
- ${dataContext.tasks_count} Tasks
- ${dataContext.time_entries_count} Zeiteinträge
- ${dataContext.users_count} Benutzer

Verfügbare Metriken: ${dataContext.available_metrics.join(', ')}
Verfügbare Dimensionen: ${dataContext.available_dimensions.join(', ')}

Erstelle eine strukturierte Report-Konfiguration, die:
1. Einen passenden Report-Namen generiert
2. Die relevanten Metriken auswählt
3. Geeignete Visualisierungen vorschlägt
4. Filter und Gruppierungen definiert
5. Eine Beschreibung des Reports liefert

Wähle nur Metriken und Dimensionen aus der verfügbaren Liste.`;

        const aiResponse = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    report_name: { type: "string" },
                    description: { type: "string" },
                    metrics: {
                        type: "array",
                        items: { type: "string" }
                    },
                    visualizations: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                type: { 
                                    type: "string",
                                    enum: ["bar_chart", "line_chart", "pie_chart", "table", "kpi_cards"]
                                },
                                title: { type: "string" },
                                metrics: {
                                    type: "array",
                                    items: { type: "string" }
                                }
                            }
                        }
                    },
                    group_by: { type: "string" },
                    filters: {
                        type: "object",
                        properties: {
                            date_range: { type: "string" },
                            project_id: { type: "string" },
                            status: { type: "string" }
                        }
                    },
                    insights: {
                        type: "array",
                        items: { type: "string" }
                    }
                }
            }
        });

        // Report-Template in DB speichern
        const template = await base44.entities.ReportTemplate.create({
            name: aiResponse.report_name,
            description: aiResponse.description,
            report_type: 'custom',
            created_by_email: user.email,
            config: {
                metrics: aiResponse.metrics,
                visualizations: aiResponse.visualizations.map(v => v.type),
                groupBy: aiResponse.group_by,
                filters: aiResponse.filters || {},
                ai_generated: true,
                visualization_details: aiResponse.visualizations
            },
            is_public: false
        });

        return Response.json({
            success: true,
            template: template,
            ai_insights: aiResponse.insights,
            message: `Report "${aiResponse.report_name}" erfolgreich erstellt`
        });

    } catch (error) {
        console.error('Error generating AI report:', error);
        return Response.json({ 
            error: error.message || 'Failed to generate AI report' 
        }, { status: 500 });
    }
});