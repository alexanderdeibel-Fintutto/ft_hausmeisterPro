import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { projectId, taskIds, considerWorkload } = await req.json();

        if (!projectId) {
            return Response.json({ error: 'Project ID required' }, { status: 400 });
        }

        // Projekt und Team-Daten laden
        const project = await base44.entities.Project.get(projectId);
        const team = await base44.entities.Team.get(project.team_id);
        const teamMembers = await base44.entities.TeamMember.filter({ team_id: team.id });

        // Tasks laden (entweder spezifische oder alle offenen)
        let tasks;
        if (taskIds && taskIds.length > 0) {
            tasks = await Promise.all(taskIds.map(id => base44.entities.Task.get(id)));
        } else {
            tasks = await base44.entities.Task.filter({ 
                project_id: projectId,
                status: { $in: ['todo', 'in_progress'] }
            });
        }

        // Für jedes Team-Mitglied: Skills, aktuelle Auslastung, Performance
        const teamAnalysis = [];
        for (const member of teamMembers) {
            const [skills, assignments, timeEntries, completedTasks] = await Promise.all([
                base44.entities.UserSkill.filter({ user_email: member.user_email }),
                base44.entities.TaskAssignment.filter({ assigned_to_email: member.user_email }),
                base44.entities.TimeEntry.filter({ user_email: member.user_email }, '-start_time', 30),
                base44.asServiceRole.entities.Task.list()
            ]);

            // Aktuelle Auslastung berechnen
            const activeTasks = await Promise.all(
                assignments.map(a => base44.entities.Task.get(a.task_id).catch(() => null))
            );
            const activeTasksFiltered = activeTasks.filter(t => t && t.status !== 'done');
            
            // Performance-Metriken
            const userCompletedTasks = completedTasks.filter(t => 
                assignments.some(a => a.task_id === t.id) && t.status === 'done'
            );
            const onTimeTasks = userCompletedTasks.filter(t => 
                !t.due_date || new Date(t.completed_at || t.updated_date) <= new Date(t.due_date)
            ).length;
            
            const avgHoursPerWeek = timeEntries.length > 0
                ? (timeEntries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0) / 60) / 4
                : 0;

            teamAnalysis.push({
                email: member.user_email,
                role: member.role,
                skills: skills,
                current_workload: {
                    active_tasks: activeTasksFiltered.length,
                    avg_hours_per_week: avgHoursPerWeek.toFixed(1),
                    workload_status: activeTasksFiltered.length > 5 ? 'high' : 
                                    activeTasksFiltered.length > 2 ? 'medium' : 'low'
                },
                performance: {
                    completed_tasks: userCompletedTasks.length,
                    on_time_rate: userCompletedTasks.length > 0 
                        ? ((onTimeTasks / userCompletedTasks.length) * 100).toFixed(0) 
                        : 'N/A',
                    completion_rate: assignments.length > 0
                        ? ((userCompletedTasks.length / assignments.length) * 100).toFixed(0)
                        : 'N/A'
                }
            });
        }

        // KI-Analyse für optimale Ressourcenzuweisung
        const prompt = `Du bist ein KI-System für intelligente Ressourcenzuweisung. Analysiere das Team und die Tasks und empfehle optimale Zuweisungen.

PROJEKT: ${project.name}
Team: ${team.name} (${teamMembers.length} Mitglieder)

TEAM-MITGLIEDER:
${teamAnalysis.map((member, idx) => `
${idx + 1}. ${member.email}
   - Rolle: ${member.role}
   - Skills: ${member.skills.map(s => `${s.skill_name} (Lvl ${s.proficiency_level})`).join(', ') || 'Keine Skills definiert'}
   - Auslastung: ${member.current_workload.workload_status} (${member.current_workload.active_tasks} aktive Tasks, ${member.current_workload.avg_hours_per_week}h/Woche)
   - Performance: ${member.performance.completed_tasks} Tasks erledigt, ${member.performance.on_time_rate}% pünktlich, ${member.performance.completion_rate}% Abschlussrate
`).join('\n')}

ZUZUWEISENDE TASKS:
${tasks.map((task, idx) => `
${idx + 1}. ${task.title}
   - Priorität: ${task.priority || 'normal'}
   - Status: ${task.status}
   - Deadline: ${task.due_date || 'Keine'}
   - Tags: ${task.tags?.join(', ') || 'Keine'}
   - Geschätzte Stunden: ${task.estimated_hours || 'Nicht angegeben'}
`).join('\n')}

AUFGABE:
Erstelle für jede Task eine Zuweisung-Empfehlung basierend auf:
1. **Skill-Matching**: Welche Team-Mitglieder haben die passenden Fähigkeiten?
2. **Workload-Balance**: Wer hat Kapazität und sollte nicht überlastet werden?
3. **Performance**: Wer liefert zuverlässig und pünktlich?
4. **Priorität**: Dringende Tasks an erfahrene Mitarbeiter

Gib für jede Task:
- Top 3 empfohlene Zuweisungen mit Begründung
- Match-Score (1-10) basierend auf Skills, Auslastung, Performance
- Workload-Impact (low/medium/high)
- Risiko-Bewertung

Zusätzlich:
- Gesamte Workload-Balance des Teams
- Empfehlungen zur Optimierung
- Identifiziere überlastete/unterlastete Mitglieder`;

        const aiResponse = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    assignments: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                task_id: { type: "string" },
                                task_title: { type: "string" },
                                recommendations: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            user_email: { type: "string" },
                                            match_score: { type: "integer", minimum: 1, maximum: 10 },
                                            reasoning: { type: "string" },
                                            skill_match: { type: "array", items: { type: "string" } },
                                            workload_impact: { 
                                                type: "string",
                                                enum: ["low", "medium", "high"]
                                            },
                                            risk_level: {
                                                type: "string",
                                                enum: ["low", "medium", "high"]
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    workload_balance: {
                        type: "object",
                        properties: {
                            status: { 
                                type: "string",
                                enum: ["balanced", "unbalanced", "critical"]
                            },
                            overloaded_members: { type: "array", items: { type: "string" } },
                            underutilized_members: { type: "array", items: { type: "string" } }
                        }
                    },
                    optimization_recommendations: {
                        type: "array",
                        items: { type: "string" }
                    }
                }
            }
        });

        return Response.json({
            success: true,
            project: project,
            team: team,
            team_analysis: teamAnalysis,
            ai_recommendations: aiResponse,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error suggesting resource allocation:', error);
        return Response.json({ 
            error: error.message || 'Failed to suggest resource allocation' 
        }, { status: 500 });
    }
});