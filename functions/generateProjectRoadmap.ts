import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { projectId, goals, duration, teamSize, constraints } = await req.json();

        if (!projectId) {
            return Response.json({ error: 'Project ID required' }, { status: 400 });
        }

        // Projekt und Team-Daten laden
        const [project, team, teamMembers, tasks, phases] = await Promise.all([
            base44.entities.Project.get(projectId),
            base44.entities.Team.get((await base44.entities.Project.get(projectId)).team_id),
            base44.entities.TeamMember.filter({ 
                team_id: (await base44.entities.Project.get(projectId)).team_id 
            }),
            base44.entities.Task.filter({ project_id: projectId }),
            base44.entities.ProjectPhase.filter({ project_id: projectId })
        ]);

        // Team-Skills analysieren
        const teamSkills = [];
        for (const member of teamMembers) {
            const skills = await base44.entities.UserSkill.filter({ user_email: member.user_email });
            teamSkills.push({
                email: member.user_email,
                role: member.role,
                skills: skills
            });
        }

        // Zeit-Tracking Daten für Geschwindigkeit
        const timeEntries = await base44.entities.TimeEntry.filter({ project_id: projectId });
        const avgTaskTime = timeEntries.length > 0 
            ? timeEntries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0) / timeEntries.length
            : 0;

        // KI-Prompt für Roadmap-Generierung
        const prompt = `Du bist ein erfahrener Projekt-Manager und erstellst eine detaillierte Projekt-Roadmap.

PROJEKT-INFORMATIONEN:
- Name: ${project.name}
- Beschreibung: ${project.description || 'Keine Beschreibung'}
- Status: ${project.status}
- Start: ${project.start_date}
- Ende: ${project.end_date}
- Budget: ${project.total_budget ? project.total_budget + ' EUR' : 'Nicht definiert'}

TEAM-RESSOURCEN:
- Team-Größe: ${teamMembers.length} Mitglieder
- Verfügbare Skills: ${teamSkills.flatMap(t => t.skills.map(s => s.skill_name)).join(', ') || 'Keine Skills definiert'}

BESTEHENDE STRUKTUR:
- Existierende Tasks: ${tasks.length}
- Definierte Phasen: ${phases.length}
- Durchschnittliche Task-Bearbeitungszeit: ${avgTaskTime.toFixed(0)} Minuten

BENUTZER-EINGABE:
- Ziele: ${goals || 'Keine spezifischen Ziele angegeben'}
- Gewünschte Dauer: ${duration || 'Nicht angegeben'}
- Constraints: ${constraints || 'Keine'}

AUFGABE:
Erstelle eine umfassende Projekt-Roadmap mit:

1. **Phasen**: Definiere 3-6 logische Projekt-Phasen mit:
   - Name und klare Beschreibung
   - Geschätzte Dauer in Tagen
   - Hauptziele und Deliverables
   - Erforderliche Skills

2. **Milestones**: Identifiziere 5-10 wichtige Meilensteine mit:
   - Name und Beschreibung
   - Zugeordnete Phase
   - Geschätztes Datum
   - Akzeptanzkriterien

3. **Aufgaben-Cluster**: Gruppiere Tasks in logische Bereiche:
   - Task-Gruppe Name
   - Beschreibung
   - Geschätzte Anzahl Tasks
   - Priorität
   - Abhängigkeiten

4. **Ressourcenplanung**: 
   - Empfohlene Team-Aufteilung pro Phase
   - Skill-Anforderungen
   - Kritische Ressourcen

5. **Risiken**: Identifiziere potenzielle Risiken und Abhängigkeiten

Berücksichtige:
- Realistische Zeitplanung basierend auf Team-Größe
- Skill-Verfügbarkeit im Team
- Abhängigkeiten zwischen Phasen
- Buffer für unvorhergesehene Ereignisse (15-20%)`;

        const aiResponse = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    summary: { type: "string" },
                    phases: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                name: { type: "string" },
                                description: { type: "string" },
                                duration_days: { type: "integer" },
                                start_offset_days: { type: "integer" },
                                goals: { type: "array", items: { type: "string" } },
                                deliverables: { type: "array", items: { type: "string" } },
                                required_skills: { type: "array", items: { type: "string" } },
                                estimated_budget: { type: "number" }
                            }
                        }
                    },
                    milestones: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                name: { type: "string" },
                                description: { type: "string" },
                                phase: { type: "string" },
                                offset_days: { type: "integer" },
                                acceptance_criteria: { type: "array", items: { type: "string" } }
                            }
                        }
                    },
                    task_clusters: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                name: { type: "string" },
                                description: { type: "string" },
                                phase: { type: "string" },
                                estimated_task_count: { type: "integer" },
                                priority: { type: "string" },
                                dependencies: { type: "array", items: { type: "string" } }
                            }
                        }
                    },
                    resource_planning: {
                        type: "object",
                        properties: {
                            team_allocation: { type: "array", items: { type: "string" } },
                            skill_requirements: { type: "array", items: { type: "string" } },
                            critical_resources: { type: "array", items: { type: "string" } }
                        }
                    },
                    risks: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                risk: { type: "string" },
                                impact: { type: "string" },
                                mitigation: { type: "string" }
                            }
                        }
                    },
                    recommendations: { type: "array", items: { type: "string" } }
                }
            }
        });

        return Response.json({
            success: true,
            project: project,
            roadmap: aiResponse,
            team_context: {
                members: teamMembers.length,
                skills_available: teamSkills.flatMap(t => t.skills).length,
                avg_task_time_minutes: avgTaskTime.toFixed(0)
            },
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error generating roadmap:', error);
        return Response.json({ 
            error: error.message || 'Failed to generate roadmap' 
        }, { status: 500 });
    }
});