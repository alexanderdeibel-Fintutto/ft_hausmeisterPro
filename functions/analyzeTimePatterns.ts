import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { userId, projectId, dateRange } = await req.json();

        // Zeiterfassungsdaten sammeln
        const timeEntries = await base44.entities.TimeEntry.list('-start_time', 2000);
        const projects = await base44.entities.Project.list();
        const tasks = await base44.entities.Task.list();
        const users = await base44.entities.User.list();

        // Filter anwenden
        let filteredEntries = timeEntries;
        if (userId && userId !== 'all') {
            filteredEntries = filteredEntries.filter(e => e.user_email === userId);
        }
        if (projectId && projectId !== 'all') {
            filteredEntries = filteredEntries.filter(e => e.project_id === projectId);
        }
        if (dateRange) {
            const startDate = new Date(dateRange.start);
            const endDate = new Date(dateRange.end);
            filteredEntries = filteredEntries.filter(e => {
                const entryDate = new Date(e.start_time);
                return entryDate >= startDate && entryDate <= endDate;
            });
        }

        // Datenanalyse für Kontext
        const projectMap = new Map(projects.map(p => [p.id, p]));
        const taskMap = new Map(tasks.map(t => [t.id, t]));
        const userMap = new Map(users.map(u => [u.id, u]));

        // Zeit pro Projekt
        const projectTime = {};
        filteredEntries.forEach(entry => {
            const projectId = entry.project_id;
            if (!projectTime[projectId]) {
                const project = projectMap.get(projectId);
                projectTime[projectId] = {
                    project_name: project?.name || 'Unbekannt',
                    total_minutes: 0,
                    entries_count: 0,
                    avg_session_minutes: 0
                };
            }
            projectTime[projectId].total_minutes += entry.duration_minutes;
            projectTime[projectId].entries_count += 1;
        });

        // Durchschnitt berechnen
        Object.values(projectTime).forEach(pt => {
            pt.avg_session_minutes = pt.entries_count > 0 ? pt.total_minutes / pt.entries_count : 0;
            pt.total_hours = (pt.total_minutes / 60).toFixed(1);
        });

        // Zeit pro Task
        const taskTime = {};
        filteredEntries.forEach(entry => {
            const taskId = entry.task_id;
            if (taskId) {
                if (!taskTime[taskId]) {
                    const task = taskMap.get(taskId);
                    taskTime[taskId] = {
                        task_title: task?.title || 'Unbekannt',
                        task_priority: task?.priority,
                        task_status: task?.status,
                        estimated_hours: task?.estimated_hours || 0,
                        total_minutes: 0,
                        entries_count: 0
                    };
                }
                taskTime[taskId].total_minutes += entry.duration_minutes;
                taskTime[taskId].entries_count += 1;
            }
        });

        Object.values(taskTime).forEach(tt => {
            tt.total_hours = (tt.total_minutes / 60).toFixed(1);
            tt.estimated_vs_actual = tt.estimated_hours > 0 
                ? ((tt.total_minutes / 60 / tt.estimated_hours - 1) * 100).toFixed(0)
                : null;
        });

        // Zeit pro Benutzer
        const userTime = {};
        filteredEntries.forEach(entry => {
            const userEmail = entry.user_email;
            if (!userTime[userEmail]) {
                const user = Array.from(userMap.values()).find(u => u.email === userEmail);
                userTime[userEmail] = {
                    user_name: user?.full_name || userEmail,
                    total_minutes: 0,
                    entries_count: 0,
                    projects: new Set()
                };
            }
            userTime[userEmail].total_minutes += entry.duration_minutes;
            userTime[userEmail].entries_count += 1;
            if (entry.project_id) {
                userTime[userEmail].projects.add(entry.project_id);
            }
        });

        Object.values(userTime).forEach(ut => {
            ut.total_hours = (ut.total_minutes / 60).toFixed(1);
            ut.avg_hours_per_day = (ut.total_minutes / 60 / 30).toFixed(1); // letzte 30 Tage
            ut.projects_count = ut.projects.size;
            delete ut.projects;
        });

        // Zeitliche Verteilung (Wochentag & Tageszeit)
        const dayOfWeek = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
        const hourOfDay = {};
        filteredEntries.forEach(entry => {
            const date = new Date(entry.start_time);
            dayOfWeek[date.getDay()] += entry.duration_minutes;
            const hour = date.getHours();
            hourOfDay[hour] = (hourOfDay[hour] || 0) + entry.duration_minutes;
        });

        const dayNames = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
        const weekdayDistribution = Object.entries(dayOfWeek).map(([day, minutes]) => ({
            day: dayNames[day],
            hours: (minutes / 60).toFixed(1)
        }));

        // Sehr kurze oder sehr lange Sessions
        const shortSessions = filteredEntries.filter(e => e.duration_minutes < 15).length;
        const longSessions = filteredEntries.filter(e => e.duration_minutes > 240).length; // > 4h

        // Top Projekte und Tasks
        const topProjects = Object.entries(projectTime)
            .sort((a, b) => b[1].total_minutes - a[1].total_minutes)
            .slice(0, 5)
            .map(([id, data]) => data);

        const topTasks = Object.entries(taskTime)
            .sort((a, b) => b[1].total_minutes - a[1].total_minutes)
            .slice(0, 10)
            .map(([id, data]) => data);

        // KI-Analyse
        const prompt = `Du bist ein erfahrener Zeitmanagement-Experte und Produktivitätsberater. Analysiere die folgenden Zeiterfassungsdaten und identifiziere Muster, Anomalien und Optimierungspotenziale.

ÜBERBLICK:
- Gesamteinträge: ${filteredEntries.length}
- Gesamtstunden: ${(filteredEntries.reduce((sum, e) => sum + e.duration_minutes, 0) / 60).toFixed(1)}h
- Durchschnittliche Sitzungsdauer: ${filteredEntries.length > 0 ? ((filteredEntries.reduce((sum, e) => sum + e.duration_minutes, 0) / filteredEntries.length) / 60).toFixed(1) : 0}h
- Sehr kurze Sessions (<15min): ${shortSessions}
- Sehr lange Sessions (>4h): ${longSessions}

TOP 5 PROJEKTE (nach Zeitaufwand):
${topProjects.map((p, i) => `${i+1}. ${p.project_name}: ${p.total_hours}h in ${p.entries_count} Sessions (Ø ${(p.avg_session_minutes / 60).toFixed(1)}h/Session)`).join('\n')}

TOP 10 TASKS (nach Zeitaufwand):
${topTasks.map((t, i) => `${i+1}. ${t.task_title}: ${t.total_hours}h${t.estimated_vs_actual ? ` (${t.estimated_vs_actual > 0 ? '+' : ''}${t.estimated_vs_actual}% vs. Schätzung)` : ''} - Priorität: ${t.task_priority || 'N/A'}`).join('\n')}

WOCHENTAGSVERTEILUNG:
${weekdayDistribution.map(d => `${d.day}: ${d.hours}h`).join('\n')}

BENUTZERAKTIVITÄT:
${Object.entries(userTime).slice(0, 5).map(([email, data]) => `- ${data.user_name}: ${data.total_hours}h in ${data.entries_count} Sessions, Ø ${data.avg_hours_per_day}h/Tag, ${data.projects_count} Projekte`).join('\n')}

Erstelle eine umfassende Analyse mit:
1. Identifikation von Mustern in der Zeitnutzung (z.B. Hauptarbeitszeiten, produktivste Tage)
2. Erkennung von Anomalien (unerwartet hohe/niedrige Zeiten, ineffiziente Muster)
3. Analyse von Zeitschätzungen vs. tatsächlichem Aufwand
4. Identifikation ineffizienter Arbeitspraktiken
5. Konkrete, umsetzbare Empfehlungen zur Optimierung`;

        const aiResponse = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    overall_efficiency_score: {
                        type: "integer",
                        minimum: 0,
                        maximum: 100,
                        description: "Gesamteffizienz-Score (0-100)"
                    },
                    summary: {
                        type: "string",
                        description: "Zusammenfassung der Analyse"
                    },
                    time_patterns: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                pattern_type: { type: "string" },
                                description: { type: "string" },
                                impact: { type: "string", enum: ["positive", "neutral", "negative"] },
                                details: { type: "string" }
                            }
                        }
                    },
                    anomalies: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                anomaly_type: { type: "string" },
                                severity: { type: "string", enum: ["low", "medium", "high"] },
                                description: { type: "string" },
                                affected_items: { type: "string" },
                                recommended_action: { type: "string" }
                            }
                        }
                    },
                    inefficiencies: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                title: { type: "string" },
                                description: { type: "string" },
                                estimated_time_waste: { type: "string" },
                                fix_suggestion: { type: "string" }
                            }
                        }
                    },
                    estimation_accuracy: {
                        type: "object",
                        properties: {
                            overall_accuracy: { type: "string", enum: ["excellent", "good", "fair", "poor"] },
                            common_issues: { type: "array", items: { type: "string" } },
                            improvement_tips: { type: "array", items: { type: "string" } }
                        }
                    },
                    optimization_recommendations: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                category: { type: "string" },
                                title: { type: "string" },
                                description: { type: "string" },
                                expected_benefit: { type: "string" },
                                priority: { type: "integer", minimum: 1, maximum: 5 }
                            }
                        }
                    },
                    key_insights: {
                        type: "array",
                        items: { type: "string" }
                    }
                }
            }
        });

        return Response.json({
            success: true,
            statistics: {
                total_entries: filteredEntries.length,
                total_hours: (filteredEntries.reduce((sum, e) => sum + e.duration_minutes, 0) / 60).toFixed(1),
                short_sessions: shortSessions,
                long_sessions: longSessions,
                top_projects: topProjects,
                top_tasks: topTasks.slice(0, 5),
                weekday_distribution: weekdayDistribution
            },
            ai_analysis: aiResponse,
            analyzed_at: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error analyzing time patterns:', error);
        return Response.json({ 
            error: error.message || 'Failed to analyze time patterns' 
        }, { status: 500 });
    }
});