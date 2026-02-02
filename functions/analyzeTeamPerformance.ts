import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { teamId, timeRange } = await req.json();

        // Daten sammeln
        const [users, teams, projects, tasks, timeEntries, taskAssignments] = await Promise.all([
            base44.entities.User.list(),
            base44.entities.Team.list(),
            base44.entities.Project.list(),
            base44.entities.Task.list('-created_date', 2000),
            base44.entities.TimeEntry.list('-start_time', 3000),
            base44.entities.TaskAssignment.list()
        ]);

        // Filter nach Team
        let filteredProjects = projects;
        if (teamId && teamId !== 'all') {
            filteredProjects = projects.filter(p => p.team_id === teamId);
        }
        const projectIds = new Set(filteredProjects.map(p => p.id));

        // Zeitbereich berechnen
        const now = new Date();
        let startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // Standard: 30 Tage
        if (timeRange === '7days') {
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        } else if (timeRange === '90days') {
            startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        }

        const filteredTasks = tasks.filter(t => projectIds.has(t.project_id));
        const filteredTimeEntries = timeEntries.filter(e => 
            projectIds.has(e.project_id) && new Date(e.start_time) >= startDate
        );

        // Benutzer-Performance berechnen
        const userPerformance = {};
        users.forEach(u => {
            const userTasks = filteredTasks.filter(t => {
                const assignments = taskAssignments.filter(a => a.task_id === t.id);
                return assignments.some(a => a.assigned_to_email === u.email);
            });

            const completedTasks = userTasks.filter(t => t.status === 'done');
            const onTimeTasks = completedTasks.filter(t => {
                if (!t.due_date) return true;
                return new Date(t.updated_date) <= new Date(t.due_date);
            });

            const userTime = filteredTimeEntries.filter(e => e.user_email === u.email);
            const totalHours = userTime.reduce((sum, e) => sum + e.duration_minutes / 60, 0);

            const highPriorityCompleted = completedTasks.filter(t => t.priority === 'high').length;
            const avgCompletionTime = userTasks.length > 0 ? 
                userTasks.reduce((sum, t) => {
                    if (t.status === 'done' && t.created_date) {
                        return sum + (new Date(t.updated_date) - new Date(t.created_date));
                    }
                    return sum;
                }, 0) / completedTasks.length / (1000 * 60 * 60 * 24) : 0;

            userPerformance[u.email] = {
                user_name: u.full_name,
                user_email: u.email,
                total_tasks: userTasks.length,
                completed_tasks: completedTasks.length,
                in_progress_tasks: userTasks.filter(t => t.status === 'in_progress').length,
                overdue_tasks: userTasks.filter(t => t.due_date && new Date(t.due_date) < now && t.status !== 'done').length,
                completion_rate: userTasks.length > 0 ? ((completedTasks.length / userTasks.length) * 100).toFixed(1) : 0,
                on_time_rate: completedTasks.length > 0 ? ((onTimeTasks.length / completedTasks.length) * 100).toFixed(1) : 0,
                total_hours: totalHours.toFixed(1),
                avg_hours_per_task: completedTasks.length > 0 ? (totalHours / completedTasks.length).toFixed(1) : 0,
                high_priority_completed: highPriorityCompleted,
                avg_completion_days: avgCompletionTime.toFixed(1),
                projects_involved: [...new Set(userTime.map(e => e.project_id))].length
            };
        });

        // Team-Metriken
        const teamMetrics = {
            total_users: Object.keys(userPerformance).filter(email => 
                userPerformance[email].total_tasks > 0
            ).length,
            total_tasks: filteredTasks.length,
            completed_tasks: filteredTasks.filter(t => t.status === 'done').length,
            in_progress_tasks: filteredTasks.filter(t => t.status === 'in_progress').length,
            overdue_tasks: filteredTasks.filter(t => t.due_date && new Date(t.due_date) < now && t.status !== 'done').length,
            total_hours: filteredTimeEntries.reduce((sum, e) => sum + e.duration_minutes / 60, 0).toFixed(1),
            avg_completion_rate: Object.values(userPerformance).length > 0 ?
                (Object.values(userPerformance).reduce((sum, u) => sum + parseFloat(u.completion_rate), 0) / 
                Object.values(userPerformance).length).toFixed(1) : 0,
            total_projects: filteredProjects.length,
            active_projects: filteredProjects.filter(p => p.status === 'active').length
        };

        // Projekt-Performance
        const projectPerformance = filteredProjects.map(project => {
            const projectTasks = filteredTasks.filter(t => t.project_id === project.id);
            const projectTime = filteredTimeEntries.filter(e => e.project_id === project.id);
            const completedTasks = projectTasks.filter(t => t.status === 'done');

            return {
                project_id: project.id,
                project_name: project.name,
                total_tasks: projectTasks.length,
                completed_tasks: completedTasks.length,
                completion_rate: projectTasks.length > 0 ? ((completedTasks.length / projectTasks.length) * 100).toFixed(1) : 0,
                total_hours: projectTime.reduce((sum, e) => sum + e.duration_minutes / 60, 0).toFixed(1),
                team_members: [...new Set(projectTime.map(e => e.user_email))].length,
                status: project.status,
                progress: project.progress || 0
            };
        });

        // Top Performer nach verschiedenen Kriterien
        const activeUsers = Object.values(userPerformance).filter(u => u.total_tasks > 0);
        
        const topByCompletionRate = [...activeUsers].sort((a, b) => 
            parseFloat(b.completion_rate) - parseFloat(a.completion_rate)
        ).slice(0, 5);

        const topByTasksCompleted = [...activeUsers].sort((a, b) => 
            b.completed_tasks - a.completed_tasks
        ).slice(0, 5);

        const topByOnTimeRate = [...activeUsers].sort((a, b) => 
            parseFloat(b.on_time_rate) - parseFloat(a.on_time_rate)
        ).slice(0, 5);

        const topByHighPriority = [...activeUsers].sort((a, b) => 
            b.high_priority_completed - a.high_priority_completed
        ).slice(0, 5);

        // KI-Analyse
        const prompt = `Du bist ein erfahrener HR-Manager und Performance-Analyst. Analysiere die folgende Team-Performance-Daten und erstelle eine umfassende Bewertung.

TEAM-ÜBERSICHT:
- Aktive Mitglieder: ${teamMetrics.total_users}
- Gesamt-Tasks: ${teamMetrics.total_tasks} (${teamMetrics.completed_tasks} erledigt, ${teamMetrics.in_progress_tasks} in Arbeit, ${teamMetrics.overdue_tasks} überfällig)
- Durchschnittliche Abschlussrate: ${teamMetrics.avg_completion_rate}%
- Gesamt-Arbeitsstunden: ${teamMetrics.total_hours}h
- Aktive Projekte: ${teamMetrics.active_projects}/${teamMetrics.total_projects}

TOP PERFORMER (nach Abschlussrate):
${topByCompletionRate.map((u, i) => `${i+1}. ${u.user_name}: ${u.completion_rate}% (${u.completed_tasks}/${u.total_tasks} Tasks)`).join('\n')}

TOP PERFORMER (nach erledigten Tasks):
${topByTasksCompleted.map((u, i) => `${i+1}. ${u.user_name}: ${u.completed_tasks} Tasks in ${u.total_hours}h`).join('\n')}

TOP PERFORMER (nach Pünktlichkeit):
${topByOnTimeRate.map((u, i) => `${i+1}. ${u.user_name}: ${u.on_time_rate}% pünktliche Abgabe`).join('\n')}

ALLE MITGLIEDER (Detailansicht):
${activeUsers.map(u => `
- ${u.user_name}:
  * Tasks: ${u.completed_tasks}/${u.total_tasks} (${u.completion_rate}% Abschlussrate)
  * Pünktlichkeit: ${u.on_time_rate}%
  * Stunden: ${u.total_hours}h (Ø ${u.avg_hours_per_task}h/Task)
  * Überfällig: ${u.overdue_tasks}
  * High-Priority erledigt: ${u.high_priority_completed}
  * Durchschnittliche Bearbeitungszeit: ${u.avg_completion_days} Tage
  * Projekte beteiligt: ${u.projects_involved}
`).join('\n')}

PROJEKT-PERFORMANCE:
${projectPerformance.map(p => `- ${p.project_name}: ${p.completion_rate}% abgeschlossen (${p.completed_tasks}/${p.total_tasks} Tasks), ${p.total_hours}h, ${p.team_members} Mitglieder`).join('\n')}

Erstelle eine detaillierte Performance-Analyse mit:
1. Identifizierung von Top-Performern und deren Stärken
2. Identifizierung von Mitarbeitern, die Unterstützung benötigen
3. Team-weite Stärken und Schwächen
4. Konkrete Verbesserungsvorschläge
5. Empfehlungen für Ressourcenallokation
6. Risikobewertung (Burnout, Überlastung, Unterauslastung)`;

        const aiResponse = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    overall_team_health: {
                        type: "string",
                        enum: ["excellent", "good", "needs_attention", "critical"]
                    },
                    summary: { type: "string" },
                    top_performers: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                user_name: { type: "string" },
                                strengths: { type: "array", items: { type: "string" } },
                                achievements: { type: "string" },
                                recognition_recommendation: { type: "string" }
                            }
                        }
                    },
                    needs_support: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                user_name: { type: "string" },
                                challenges: { type: "array", items: { type: "string" } },
                                support_recommendations: { type: "string" },
                                priority: { type: "string", enum: ["low", "medium", "high"] }
                            }
                        }
                    },
                    team_strengths: { type: "array", items: { type: "string" } },
                    team_weaknesses: { type: "array", items: { type: "string" } },
                    improvement_areas: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                area: { type: "string" },
                                description: { type: "string" },
                                action_steps: { type: "array", items: { type: "string" } },
                                expected_impact: { type: "string" }
                            }
                        }
                    },
                    resource_allocation_suggestions: {
                        type: "array",
                        items: { type: "string" }
                    },
                    risk_alerts: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                risk_type: { type: "string" },
                                severity: { type: "string", enum: ["low", "medium", "high"] },
                                description: { type: "string" },
                                mitigation: { type: "string" }
                            }
                        }
                    },
                    strategic_recommendations: {
                        type: "array",
                        items: { type: "string" }
                    }
                }
            }
        });

        return Response.json({
            success: true,
            team_metrics: teamMetrics,
            user_performance: Object.values(userPerformance).filter(u => u.total_tasks > 0),
            project_performance: projectPerformance,
            leaderboards: {
                by_completion_rate: topByCompletionRate,
                by_tasks_completed: topByTasksCompleted,
                by_on_time_rate: topByOnTimeRate,
                by_high_priority: topByHighPriority
            },
            ai_analysis: aiResponse,
            analyzed_at: new Date().toISOString(),
            time_range: timeRange || '30days'
        });

    } catch (error) {
        console.error('Error analyzing team performance:', error);
        return Response.json({ 
            error: error.message || 'Failed to analyze team performance' 
        }, { status: 500 });
    }
});