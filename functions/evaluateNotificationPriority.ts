import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { notification } = await req.json();

        if (!notification) {
            return Response.json({ error: 'Notification data required' }, { status: 400 });
        }

        // Benutzerkontext und Aktivitätsdaten sammeln
        const [userAlertConfigs, recentNotifications, userTasks, timeEntries] = await Promise.all([
            base44.entities.AlertConfig.filter({ user_email: user.email }),
            base44.entities.Notification.filter({ user_email: user.email }, '-created_date', 50),
            base44.asServiceRole.entities.Task.list('-created_date', 100),
            base44.asServiceRole.entities.TimeEntry.filter({ user_email: user.email }, '-start_time', 50)
        ]);

        // Benutzer-Präferenzen analysieren
        const userPreferences = {
            enabled_alerts: userAlertConfigs.filter(c => c.is_enabled).map(c => c.alert_type),
            min_priority: userAlertConfigs[0]?.min_priority || 'medium',
            recent_notification_count: recentNotifications.length,
            unread_notifications: recentNotifications.filter(n => !n.is_read).length
        };

        // Kontext-Daten für KI
        const contextData = {
            user_role: user.role,
            active_task_count: userTasks.filter(t => t.status !== 'done').length,
            recent_activity_level: timeEntries.length > 0 ? 'active' : 'low',
            notification_fatigue: recentNotifications.length > 20 ? 'high' : 'normal',
            time_of_day: new Date().getHours(),
            day_of_week: new Date().getDay()
        };

        // KI-Bewertung der Benachrichtigung
        const prompt = `Du bist ein intelligentes Benachrichtigungssystem. Bewerte die Wichtigkeit und Relevanz dieser Benachrichtigung für den Benutzer.

BENACHRICHTIGUNG:
- Typ: ${notification.type}
- Titel: ${notification.title}
- Nachricht: ${notification.message}
- Bezogene Entität: ${notification.related_entity_type || 'N/A'}

BENUTZER-KONTEXT:
- Rolle: ${contextData.user_role}
- Aktive Tasks: ${contextData.active_task_count}
- Aktivitätslevel: ${contextData.recent_activity_level}
- Ungelesene Benachrichtigungen: ${userPreferences.unread_notifications}
- Benachrichtigungs-Müdigkeit: ${contextData.notification_fatigue}
- Tageszeit: ${contextData.time_of_day}:00 Uhr
- Wochentag: ${contextData.day_of_week === 0 ? 'Sonntag' : contextData.day_of_week === 6 ? 'Samstag' : 'Werktag'}

BENUTZER-PRÄFERENZEN:
- Aktivierte Alert-Typen: ${userPreferences.enabled_alerts.join(', ') || 'Alle'}
- Mindestpriorität: ${userPreferences.min_priority}

AUFGABE:
1. Bewerte die Priorität dieser Benachrichtigung (low, medium, high, critical)
2. Bewerte die Relevanz für diesen spezifischen Benutzer (1-10)
3. Empfehle, ob die Benachrichtigung gesendet werden soll (send, defer, suppress)
4. Wenn defer: Empfehle besten Zeitpunkt für Versand
5. Erkläre kurz die Begründung

Berücksichtige:
- Spam-Vermeidung bei Benachrichtigungs-Müdigkeit
- Tageszeit und Wochentag
- Benutzerpräferenzen und Aktivitätsmuster
- Dringlichkeit vs. Wichtigkeit`;

        const aiResponse = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    priority: {
                        type: "string",
                        enum: ["low", "medium", "high", "critical"]
                    },
                    relevance_score: {
                        type: "integer",
                        minimum: 1,
                        maximum: 10
                    },
                    recommendation: {
                        type: "string",
                        enum: ["send", "defer", "suppress"]
                    },
                    defer_until: {
                        type: "string"
                    },
                    reasoning: {
                        type: "string"
                    },
                    suggested_channels: {
                        type: "array",
                        items: {
                            type: "string",
                            enum: ["in_app", "email", "push"]
                        }
                    },
                    is_actionable: {
                        type: "boolean"
                    },
                    spam_likelihood: {
                        type: "string",
                        enum: ["low", "medium", "high"]
                    }
                }
            }
        });

        return Response.json({
            success: true,
            evaluation: aiResponse,
            context: contextData,
            user_preferences: userPreferences,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error evaluating notification:', error);
        return Response.json({ 
            error: error.message || 'Failed to evaluate notification' 
        }, { status: 500 });
    }
});