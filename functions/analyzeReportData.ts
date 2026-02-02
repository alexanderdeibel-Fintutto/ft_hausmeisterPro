import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { reportType, filters } = await req.json();

        // Daten sammeln
        const projects = await base44.entities.Project.list();
        const tasks = await base44.entities.Task.list('-created_date', 500);
        const timeEntries = await base44.entities.TimeEntry.list('-start_time', 1000);
        const users = await base44.entities.User.list();

        // Metriken berechnen
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(t => t.status === 'done').length;
        const completionRate = totalTasks > 0 ? (completedTasks / totalTasks * 100).toFixed(1) : 0;

        const totalHours = timeEntries.reduce((sum, e) => sum + (e.duration_minutes / 60), 0);
        
        const tasksByPriority = {
            critical: tasks.filter(t => t.priority === 'critical').length,
            urgent: tasks.filter(t => t.priority === 'urgent').length,
            high: tasks.filter(t => t.priority === 'high').length,
            medium: tasks.filter(t => t.priority === 'medium').length,
            low: tasks.filter(t => t.priority === 'low').length
        };

        const tasksByStatus = {
            todo: tasks.filter(t => t.status === 'todo').length,
            in_progress: tasks.filter(t => t.status === 'in_progress').length,
            blocked: tasks.filter(t => t.status === 'blocked').length,
            done: tasks.filter(t => t.status === 'done').length
        };

        const projectProgress = projects.map(p => ({
            name: p.name,
            progress: p.progress || 0,
            status: p.status
        }));

        // AI-Analyse
        const prompt = `Du bist ein intelligenter Daten-Analyst für ein Projektmanagement-System. Analysiere die folgenden Daten und erstelle einen umfassenden Insight-Report.

Daten-Übersicht:
- Gesamt Tasks: ${totalTasks}
- Abgeschlossene Tasks: ${completedTasks}
- Abschlussrate: ${completionRate}%
- Gesamt Arbeitsstunden: ${totalHours.toFixed(1)}h
- Anzahl Projekte: ${projects.length}
- Anzahl Benutzer: ${users.length}

Tasks nach Priorität:
- Kritisch: ${tasksByPriority.critical}
- Dringend: ${tasksByPriority.urgent}
- Hoch: ${tasksByPriority.high}
- Mittel: ${tasksByPriority.medium}
- Niedrig: ${tasksByPriority.low}

Tasks nach Status:
- Zu erledigen: ${tasksByStatus.todo}
- In Bearbeitung: ${tasksByStatus.in_progress}
- Blockiert: ${tasksByStatus.blocked}
- Erledigt: ${tasksByStatus.done}

Projekte:
${projectProgress.slice(0, 5).map(p => `- ${p.name}: ${p.progress}% (${p.status})`).join('\n')}

Analysiere diese Daten und liefere:
1. Wichtigste Erkenntnisse (Key Insights)
2. Identifizierte Trends
3. Potenzielle Probleme oder Risiken
4. Konkrete Handlungsempfehlungen
5. Zusammenfassung in 2-3 Sätzen`;

        const aiResponse = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    key_insights: {
                        type: "array",
                        items: { type: "string" }
                    },
                    trends: {
                        type: "array",
                        items: { type: "string" }
                    },
                    risks: {
                        type: "array",
                        items: { type: "string" }
                    },
                    recommendations: {
                        type: "array",
                        items: { type: "string" }
                    },
                    summary: { type: "string" }
                }
            }
        });

        return Response.json({
            success: true,
            metrics: {
                totalTasks,
                completedTasks,
                completionRate: parseFloat(completionRate),
                totalHours: parseFloat(totalHours.toFixed(2)),
                tasksByPriority,
                tasksByStatus
            },
            ai_analysis: aiResponse
        });

    } catch (error) {
        console.error('Error analyzing report data:', error);
        return Response.json({ 
            error: error.message || 'Failed to analyze report data' 
        }, { status: 500 });
    }
});