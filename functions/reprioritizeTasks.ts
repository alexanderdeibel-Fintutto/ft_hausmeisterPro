import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { projectId } = await req.json();

        if (!projectId) {
            return Response.json({ error: 'projectId is required' }, { status: 400 });
        }

        // Projektdaten sammeln
        const projects = await base44.entities.Project.filter({ id: projectId });
        if (projects.length === 0) {
            return Response.json({ error: 'Project not found' }, { status: 404 });
        }
        const project = projects[0];

        const tasks = await base44.entities.Task.filter({ project_id: projectId });
        const timeEntries = await base44.entities.TimeEntry.filter({ project_id: projectId }, '-start_time', 1000);
        const assignments = await base44.entities.TaskAssignment.list('-created_date', 500);
        const users = await base44.entities.User.list();

        // Team-Auslastung berechnen
        const teamWorkload = {};
        for (const assignment of assignments) {
            const task = tasks.find(t => t.id === assignment.task_id);
            if (task && task.status !== 'done') {
                if (!teamWorkload[assignment.user_email]) {
                    teamWorkload[assignment.user_email] = 0;
                }
                teamWorkload[assignment.user_email] += task.estimated_hours || 0;
            }
        }

        // Prompt für KI erstellen
        const prompt = `Du bist ein KI-gestützter Projektmanagement-Assistent. Analysiere den aktuellen Projektzustand und priorisiere die offenen Tasks neu.

Projekt: ${project.name}
Fortschritt: ${project.progress}%
Enddatum: ${project.end_date}
Budget-Status: ${project.total_budget ? `${project.total_budget} EUR` : 'Nicht definiert'}

Aktuelle Tasks (${tasks.length} gesamt):
${tasks.map(t => `- [${t.status}] ${t.title} (Priorität: ${t.priority}, Geschätzt: ${t.estimated_hours || 'N/A'} h)`).join('\n')}

Team-Auslastung:
${Object.entries(teamWorkload).map(([email, hours]) => `- ${email}: ${hours.toFixed(1)} h zugewiesen`).join('\n')}

Analysiere und priorisiere die Tasks neu basierend auf:
1. Projektfortschritt und verbleibende Zeit bis zum Enddatum
2. Abhängigkeiten und kritischer Pfad
3. Team-Auslastung und Kapazitäten
4. Dringlichkeit und Wichtigkeit
5. Risiken und Blocker

Gib für JEDEN Task eine neue Priorität zurück (low, medium, high, urgent, critical) und eine kurze Begründung.`;

        const response = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    reprioritized_tasks: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                task_title: { type: "string" },
                                new_priority: { 
                                    type: "string",
                                    enum: ["low", "medium", "high", "urgent", "critical"]
                                },
                                reason: { type: "string" }
                            }
                        }
                    },
                    overall_recommendation: { type: "string" }
                }
            }
        });

        // Tasks aktualisieren
        const updates = [];
        for (const recommendation of response.reprioritized_tasks) {
            const task = tasks.find(t => t.title === recommendation.task_title);
            if (task && task.priority !== recommendation.new_priority) {
                await base44.entities.Task.update(task.id, {
                    priority: recommendation.new_priority
                });
                updates.push({
                    task: task.title,
                    old_priority: task.priority,
                    new_priority: recommendation.new_priority,
                    reason: recommendation.reason
                });
            }
        }

        return Response.json({
            success: true,
            message: `${updates.length} Tasks neu priorisiert`,
            updates: updates,
            recommendation: response.overall_recommendation
        });

    } catch (error) {
        console.error('Error reprioritizing tasks:', error);
        return Response.json({ 
            error: error.message || 'Failed to reprioritize tasks' 
        }, { status: 500 });
    }
});