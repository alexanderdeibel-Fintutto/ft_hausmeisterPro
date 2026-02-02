import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { date, includeCalendar } = await req.json();
        const targetDate = date ? new Date(date) : new Date();
        targetDate.setHours(0, 0, 0, 0);

        // Historische Zeiteinträge für Muster-Analyse
        const historicalEntries = await base44.entities.TimeEntry.filter(
            { user_email: user.email },
            '-start_time',
            100
        );

        // Offene Tasks
        const taskAssignments = await base44.entities.TaskAssignment.filter({
            assigned_to_email: user.email
        });
        
        const tasks = await Promise.all(
            taskAssignments.map(a => base44.entities.Task.get(a.task_id).catch(() => null))
        );
        const activeTasks = tasks.filter(t => t && t.status !== 'done');

        // Projekte für Kontext
        const projects = await base44.entities.Project.list();

        // Kalendereinträge abrufen (falls aktiviert)
        let calendarEvents = [];
        if (includeCalendar) {
            try {
                const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');
                
                const startOfDay = new Date(targetDate);
                const endOfDay = new Date(targetDate);
                endOfDay.setHours(23, 59, 59, 999);

                const calendarResponse = await fetch(
                    `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
                    `timeMin=${startOfDay.toISOString()}&` +
                    `timeMax=${endOfDay.toISOString()}&` +
                    `singleEvents=true&` +
                    `orderBy=startTime`,
                    {
                        headers: {
                            'Authorization': `Bearer ${accessToken}`,
                            'Accept': 'application/json'
                        }
                    }
                );

                if (calendarResponse.ok) {
                    const calendarData = await calendarResponse.json();
                    calendarEvents = calendarData.items || [];
                }
            } catch (calendarError) {
                console.error('Calendar fetch error:', calendarError);
            }
        }

        // Arbeitsmuster analysieren
        const workPatterns = analyzeWorkPatterns(historicalEntries);

        // KI-Prompt für intelligente Vorschläge
        const prompt = `Du bist ein KI-Assistent für intelligente Zeiterfassung. Analysiere die Daten und schlage sinnvolle Zeiteinträge vor.

BENUTZER: ${user.email}
ZIEL-DATUM: ${targetDate.toLocaleDateString('de-DE')}
WOCHENTAG: ${['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][targetDate.getDay()]}

KALENDEREINTRÄGE FÜR DIESEN TAG:
${calendarEvents.length > 0 ? calendarEvents.map(e => `
- ${e.summary || 'Kein Titel'}
  Zeit: ${e.start?.dateTime ? new Date(e.start.dateTime).toLocaleTimeString('de-DE', {hour: '2-digit', minute: '2-digit'}) : 'Ganztägig'}
  Dauer: ${e.start?.dateTime && e.end?.dateTime ? Math.round((new Date(e.end.dateTime) - new Date(e.start.dateTime)) / 60000) + ' Min' : 'N/A'}
  ${e.description ? 'Beschreibung: ' + e.description.substring(0, 100) : ''}
`).join('\n') : 'Keine Kalendereinträge'}

AKTIVE TASKS:
${activeTasks.slice(0, 10).map(t => {
    const project = projects.find(p => p.id === t.project_id);
    return `- ${t.title} (${project?.name || 'Kein Projekt'})
  Priorität: ${t.priority || 'normal'}, Status: ${t.status}
  ${t.due_date ? 'Deadline: ' + new Date(t.due_date).toLocaleDateString('de-DE') : ''}
  ${t.estimated_hours ? 'Geschätzt: ' + t.estimated_hours + 'h' : ''}`;
}).join('\n')}

ARBEITSMUSTER DES BENUTZERS:
- Durchschnittliche Arbeitszeit: ${workPatterns.avgDailyHours.toFixed(1)}h/Tag
- Häufigste Arbeitszeiten: ${workPatterns.commonWorkHours.join(', ')} Uhr
- Häufigste Projekte: ${workPatterns.topProjects.slice(0, 3).join(', ') || 'Keine Muster'}
- Durchschnittliche Eintragsdauer: ${workPatterns.avgEntryDuration.toFixed(0)} Min

AUFGABE:
Erstelle 3-8 intelligente Zeiterfassungs-Vorschläge für diesen Tag. Berücksichtige:

1. **Kalender-Meetings**: Wenn es Kalendereinträge gibt, schlage passende Zeiteinträge vor
   - Matched Meetings zu relevanten Projekten/Tasks
   - Berücksichtige Meeting-Zeiten und -Dauern

2. **Aktive Tasks**: Schlage Zeiteinträge für wichtige offene Tasks vor
   - Priorisiere Tasks mit nahenden Deadlines
   - Berücksichtige geschätzte Stunden

3. **Arbeitsmuster**: Nutze typische Arbeitszeiten und Gewohnheiten
   - Realistische Startzeiten basierend auf Mustern
   - Typische Projektarbeit

4. **Vollständigkeit**: Stelle sicher, dass Vorschläge einen normalen Arbeitstag abdecken
   - Pausen berücksichtigen
   - Realistische Zeitaufteilung

Für jeden Vorschlag gib an:
- Projekt & Task (IDs falls vorhanden, sonst null)
- Start-Zeit und Dauer in Minuten
- Beschreibung/Notizen
- Confidence Score (1-10) basierend auf verfügbaren Daten
- Grund für den Vorschlag`;

        const aiResponse = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    suggestions: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                project_id: { type: "string" },
                                task_id: { type: "string" },
                                start_time: { type: "string" },
                                duration_minutes: { type: "integer" },
                                description: { type: "string" },
                                confidence_score: { type: "integer", minimum: 1, maximum: 10 },
                                reasoning: { type: "string" },
                                source: {
                                    type: "string",
                                    enum: ["calendar", "task", "pattern", "combined"]
                                },
                                calendar_event_id: { type: "string" }
                            }
                        }
                    },
                    summary: { type: "string" },
                    total_suggested_hours: { type: "number" }
                }
            }
        });

        return Response.json({
            success: true,
            date: targetDate.toISOString(),
            suggestions: aiResponse.suggestions || [],
            summary: aiResponse.summary,
            total_suggested_hours: aiResponse.total_suggested_hours,
            context: {
                calendar_events: calendarEvents.length,
                active_tasks: activeTasks.length,
                work_patterns: workPatterns
            },
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error suggesting time entries:', error);
        return Response.json({ 
            error: error.message || 'Failed to suggest time entries' 
        }, { status: 500 });
    }
});

function analyzeWorkPatterns(entries) {
    if (entries.length === 0) {
        return {
            avgDailyHours: 8,
            commonWorkHours: [9, 10, 14, 15],
            topProjects: [],
            avgEntryDuration: 120
        };
    }

    // Durchschnittliche tägliche Stunden
    const totalMinutes = entries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0);
    const avgDailyHours = (totalMinutes / 60) / Math.min(entries.length / 3, 30);

    // Häufigste Arbeitszeiten
    const workHours = entries
        .filter(e => e.start_time)
        .map(e => new Date(e.start_time).getHours());
    const hourCounts = {};
    workHours.forEach(h => hourCounts[h] = (hourCounts[h] || 0) + 1);
    const commonWorkHours = Object.entries(hourCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([h]) => parseInt(h));

    // Top Projekte
    const projectCounts = {};
    entries.forEach(e => {
        if (e.project_id) projectCounts[e.project_id] = (projectCounts[e.project_id] || 0) + 1;
    });
    const topProjects = Object.entries(projectCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id]) => id);

    // Durchschnittliche Eintragsdauer
    const avgEntryDuration = totalMinutes / entries.length;

    return {
        avgDailyHours: Math.max(4, Math.min(10, avgDailyHours)),
        commonWorkHours: commonWorkHours.length > 0 ? commonWorkHours : [9, 10, 14, 15],
        topProjects,
        avgEntryDuration: Math.max(30, Math.min(240, avgEntryDuration))
    };
}