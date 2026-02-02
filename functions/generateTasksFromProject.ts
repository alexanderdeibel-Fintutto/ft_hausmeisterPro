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

        // Projekt abrufen
        const projects = await base44.entities.Project.filter({ id: projectId });
        if (projects.length === 0) {
            return Response.json({ error: 'Project not found' }, { status: 404 });
        }
        const project = projects[0];

        // Prompt für KI erstellen
        const prompt = `Du bist ein Projektmanagement-Experte. Analysiere die folgende Projektbeschreibung und generiere eine detaillierte Liste von Tasks, die für die erfolgreiche Durchführung des Projekts notwendig sind.

Projektname: ${project.name}
Beschreibung: ${project.description || 'Keine Beschreibung vorhanden'}
Startdatum: ${project.start_date}
Enddatum: ${project.end_date}
Status: ${project.status}

Erstelle 8-15 konkrete, umsetzbare Tasks. Für jeden Task gib an:
- Einen präzisen Titel
- Eine detaillierte Beschreibung
- Die geschätzte Dauer in Stunden
- Die Priorität (low, medium, high, urgent)
- Tags zur Kategorisierung

Berücksichtige dabei:
- Die Projektphasen von Anfang bis Ende
- Abhängigkeiten zwischen Tasks
- Realistische Zeitschätzungen
- Best Practices im Projektmanagement`;

        const response = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    tasks: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                title: { type: "string" },
                                description: { type: "string" },
                                estimated_hours: { type: "number" },
                                priority: { 
                                    type: "string",
                                    enum: ["low", "medium", "high", "urgent"]
                                },
                                tags: {
                                    type: "array",
                                    items: { type: "string" }
                                }
                            }
                        }
                    }
                }
            }
        });

        // Tasks in der Datenbank erstellen
        const createdTasks = [];
        for (const taskData of response.tasks) {
            const task = await base44.entities.Task.create({
                team_id: project.team_id,
                project_id: project.id,
                title: taskData.title,
                description: taskData.description,
                estimated_hours: taskData.estimated_hours,
                priority: taskData.priority,
                tags: taskData.tags,
                status: 'todo'
            });
            createdTasks.push(task);
        }

        return Response.json({
            success: true,
            message: `${createdTasks.length} Tasks erfolgreich generiert`,
            tasks: createdTasks
        });

    } catch (error) {
        console.error('Error generating tasks:', error);
        return Response.json({ 
            error: error.message || 'Failed to generate tasks' 
        }, { status: 500 });
    }
});