import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { taskId } = await req.json();

        if (!taskId) {
            return Response.json({ error: 'taskId is required' }, { status: 400 });
        }

        // Task abrufen
        const tasks = await base44.entities.Task.filter({ id: taskId });
        if (tasks.length === 0) {
            return Response.json({ error: 'Task not found' }, { status: 404 });
        }
        const task = tasks[0];

        // Team-Mitglieder und deren Daten sammeln
        const teamMembers = await base44.entities.TeamMember.filter({ team_id: task.team_id });
        const users = await base44.entities.User.list();
        const allTasks = await base44.entities.Task.filter({ team_id: task.team_id });
        const assignments = await base44.entities.TaskAssignment.list('-created_date', 1000);
        const timeEntries = await base44.entities.TimeEntry.list('-start_time', 2000);

        // Benutzerprofile erstellen
        const userProfiles = teamMembers.map(member => {
            const userData = users.find(u => u.email === member.user_email);
            
            // Zugewiesene Tasks
            const assignedTasks = assignments
                .filter(a => a.user_email === member.user_email)
                .map(a => allTasks.find(t => t.id === a.task_id))
                .filter(t => t && t.status !== 'done');

            // Workload berechnen
            const workload = assignedTasks.reduce((sum, t) => sum + (t.estimated_hours || 0), 0);

            // Abgeschlossene Tasks
            const completedTasks = assignments
                .filter(a => a.user_email === member.user_email)
                .map(a => allTasks.find(t => t.id === a.task_id))
                .filter(t => t && t.status === 'done');

            // Arbeitsstunden
            const userHours = timeEntries
                .filter(e => e.user_email === member.user_email)
                .reduce((sum, e) => sum + (e.duration_minutes / 60), 0);

            // Erfolgsquote
            const totalAssigned = assignedTasks.length + completedTasks.length;
            const successRate = totalAssigned > 0 ? (completedTasks.length / totalAssigned) * 100 : 0;

            return {
                email: member.user_email,
                full_name: userData?.full_name || member.user_email,
                role: member.role,
                job_title: userData?.job_title,
                hourly_rate: userData?.hourly_rate,
                current_workload_hours: workload,
                active_tasks: assignedTasks.length,
                completed_tasks: completedTasks.length,
                total_hours_worked: userHours,
                success_rate: successRate.toFixed(1)
            };
        });

        // Prompt für KI erstellen
        const prompt = `Du bist ein KI-gestützter Team-Management-Assistent. Analysiere die folgende Task und empfehle die 3 besten Team-Mitglieder für die Zuweisung.

Task:
- Titel: ${task.title}
- Beschreibung: ${task.description || 'Keine Beschreibung'}
- Priorität: ${task.priority}
- Geschätzte Stunden: ${task.estimated_hours || 'Nicht definiert'}
- Tags: ${task.tags?.join(', ') || 'Keine'}

Verfügbare Team-Mitglieder:
${userProfiles.map(p => `
- ${p.full_name} (${p.email})
  - Rolle: ${p.role}
  - Position: ${p.job_title || 'N/A'}
  - Aktuelle Auslastung: ${p.current_workload_hours.toFixed(1)} h (${p.active_tasks} aktive Tasks)
  - Abgeschlossene Tasks: ${p.completed_tasks}
  - Erfolgsquote: ${p.success_rate}%
  - Gearbeitete Stunden: ${p.total_hours_worked.toFixed(1)} h
`).join('\n')}

Analysiere und empfehle die Top 3 Kandidaten basierend auf:
1. Fachliche Eignung für die Task
2. Aktuelle Auslastung und Verfügbarkeit
3. Bisherige Performance und Erfolgsquote
4. Rolle und Verantwortungsbereich
5. Workload-Verteilung im Team

Gib für jeden Kandidaten einen Matching-Score (0-100) und eine detaillierte Begründung.`;

        const response = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    recommendations: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                user_email: { type: "string" },
                                user_name: { type: "string" },
                                matching_score: { type: "number" },
                                reason: { type: "string" },
                                pros: {
                                    type: "array",
                                    items: { type: "string" }
                                },
                                cons: {
                                    type: "array",
                                    items: { type: "string" }
                                }
                            }
                        }
                    },
                    overall_analysis: { type: "string" }
                }
            }
        });

        return Response.json({
            success: true,
            task: {
                id: task.id,
                title: task.title
            },
            recommendations: response.recommendations,
            analysis: response.overall_analysis
        });

    } catch (error) {
        console.error('Error suggesting assignments:', error);
        return Response.json({ 
            error: error.message || 'Failed to suggest assignments' 
        }, { status: 500 });
    }
});