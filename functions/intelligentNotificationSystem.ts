import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        // Admin-only für automatische System-Checks
        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const notifications = [];
        const now = new Date();

        // Alle Benutzer mit Alert-Konfigurationen abrufen
        const [allAlertConfigs, allTasks, allProjects, allTimeEntries, allBudgetAlerts] = await Promise.all([
            base44.asServiceRole.entities.AlertConfig.filter({ is_enabled: true }),
            base44.asServiceRole.entities.Task.list(),
            base44.asServiceRole.entities.Project.list(),
            base44.asServiceRole.entities.TimeEntry.list('-start_time', 500),
            base44.asServiceRole.entities.BudgetAlert.filter({ is_resolved: false })
        ]);

        // Gruppiere Configs nach Benutzer
        const configsByUser = {};
        allAlertConfigs.forEach(config => {
            if (!configsByUser[config.user_email]) {
                configsByUser[config.user_email] = [];
            }
            configsByUser[config.user_email].push(config);
        });

        // Für jeden Benutzer kritische Ereignisse prüfen
        for (const [userEmail, configs] of Object.entries(configsByUser)) {
            const enabledTypes = configs.map(c => c.alert_type);
            
            // 1. ÜBERFÄLLIGE TASKS
            if (enabledTypes.includes('overdue_tasks')) {
                const config = configs.find(c => c.alert_type === 'overdue_tasks');
                const threshold = config?.threshold_config?.overdue_task_count || 1;
                
                const userAssignments = await base44.asServiceRole.entities.TaskAssignment.filter({ 
                    assigned_to_email: userEmail 
                });
                const userTaskIds = userAssignments.map(a => a.task_id);
                const overdueTasks = allTasks.filter(t => 
                    userTaskIds.includes(t.id) &&
                    t.due_date && 
                    new Date(t.due_date) < now && 
                    t.status !== 'done'
                );

                if (overdueTasks.length >= threshold) {
                    notifications.push({
                        user_email: userEmail,
                        type: 'deadline_reminder',
                        title: `${overdueTasks.length} überfällige Tasks`,
                        message: `Sie haben ${overdueTasks.length} überfällige Tasks, die Ihre Aufmerksamkeit benötigen.`,
                        related_entity_type: 'Task',
                        config: config,
                        priority: overdueTasks.length > 5 ? 'high' : 'medium',
                        data: { overdue_count: overdueTasks.length }
                    });
                }
            }

            // 2. DEADLINE APPROACHING
            if (enabledTypes.includes('deadline_approaching')) {
                const config = configs.find(c => c.alert_type === 'deadline_approaching');
                const daysThreshold = config?.threshold_config?.days_before_deadline || 2;
                
                const userAssignments = await base44.asServiceRole.entities.TaskAssignment.filter({ 
                    assigned_to_email: userEmail 
                });
                const userTaskIds = userAssignments.map(a => a.task_id);
                const upcomingTasks = allTasks.filter(t => {
                    if (!userTaskIds.includes(t.id) || !t.due_date || t.status === 'done') return false;
                    const dueDate = new Date(t.due_date);
                    const daysUntil = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
                    return daysUntil > 0 && daysUntil <= daysThreshold;
                });

                if (upcomingTasks.length > 0) {
                    notifications.push({
                        user_email: userEmail,
                        type: 'deadline_reminder',
                        title: `${upcomingTasks.length} Deadlines stehen bevor`,
                        message: `${upcomingTasks.length} Tasks haben Deadlines in den nächsten ${daysThreshold} Tagen.`,
                        related_entity_type: 'Task',
                        config: config,
                        priority: 'medium',
                        data: { upcoming_count: upcomingTasks.length }
                    });
                }
            }

            // 3. HIGH PRIORITY TASKS
            if (enabledTypes.includes('high_priority_task')) {
                const userAssignments = await base44.asServiceRole.entities.TaskAssignment.filter({ 
                    assigned_to_email: userEmail 
                });
                const userTaskIds = userAssignments.map(a => a.task_id);
                const highPriorityTasks = allTasks.filter(t => 
                    userTaskIds.includes(t.id) &&
                    t.priority === 'high' && 
                    t.status !== 'done'
                );

                if (highPriorityTasks.length > 0) {
                    notifications.push({
                        user_email: userEmail,
                        type: 'task_assignment',
                        title: `${highPriorityTasks.length} High-Priority Tasks`,
                        message: `Sie haben ${highPriorityTasks.length} offene High-Priority Tasks.`,
                        related_entity_type: 'Task',
                        priority: 'high',
                        data: { high_priority_count: highPriorityTasks.length }
                    });
                }
            }

            // 4. BUDGET RISKS
            if (enabledTypes.includes('budget_risk')) {
                const config = configs.find(c => c.alert_type === 'budget_risk');
                const budgetThreshold = config?.threshold_config?.budget_percentage || 80;
                
                const criticalBudgetAlerts = allBudgetAlerts.filter(alert => 
                    alert.current_percentage >= budgetThreshold &&
                    ['budget_warning', 'budget_exceeded', 'forecast_overrun'].includes(alert.alert_type)
                );

                if (criticalBudgetAlerts.length > 0) {
                    notifications.push({
                        user_email: userEmail,
                        type: 'project_update',
                        title: `${criticalBudgetAlerts.length} Budget-Warnungen`,
                        message: `Es gibt ${criticalBudgetAlerts.length} kritische Budget-Warnungen in Ihren Projekten.`,
                        related_entity_type: 'BudgetAlert',
                        config: config,
                        priority: 'high',
                        data: { alert_count: criticalBudgetAlerts.length }
                    });
                }
            }

            // 5. UNUSUAL TIME TRACKING
            if (enabledTypes.includes('unusual_time')) {
                const config = configs.find(c => c.alert_type === 'unusual_time');
                const deviationThreshold = config?.threshold_config?.time_deviation_percentage || 50;
                
                const userTimeEntries = allTimeEntries.filter(e => e.user_email === userEmail);
                
                if (userTimeEntries.length >= 10) {
                    const recentEntries = userTimeEntries.slice(0, 7);
                    const olderEntries = userTimeEntries.slice(7, 30);
                    
                    const recentAvg = recentEntries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0) / recentEntries.length;
                    const olderAvg = olderEntries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0) / olderEntries.length;
                    
                    if (olderAvg > 0) {
                        const deviation = Math.abs((recentAvg - olderAvg) / olderAvg * 100);
                        
                        if (deviation >= deviationThreshold) {
                            notifications.push({
                                user_email: userEmail,
                                type: 'project_update',
                                title: 'Ungewöhnliche Zeitaufwände erkannt',
                                message: `Ihre Zeitaufwände weichen um ${deviation.toFixed(0)}% vom Durchschnitt ab.`,
                                related_entity_type: 'TimeEntry',
                                config: config,
                                priority: 'medium',
                                data: { deviation_percentage: deviation.toFixed(0) }
                            });
                        }
                    }
                }
            }
        }

        // KI-Bewertung für jede Benachrichtigung
        const evaluatedNotifications = [];
        for (const notification of notifications) {
            try {
                const evaluation = await base44.functions.invoke('evaluateNotificationPriority', {
                    notification: notification
                });

                if (evaluation.data.success && evaluation.data.evaluation.recommendation === 'send') {
                    // Benachrichtigung mit KI-bewerteter Priorität erstellen
                    const notificationData = {
                        user_email: notification.user_email,
                        type: notification.type,
                        title: notification.title,
                        message: notification.message,
                        related_entity_type: notification.related_entity_type,
                        is_read: false,
                        send_email: notification.config?.notification_channels?.includes('email') || false
                    };

                    const created = await base44.asServiceRole.entities.Notification.create(notificationData);
                    evaluatedNotifications.push({
                        ...created,
                        ai_evaluation: evaluation.data.evaluation
                    });

                    // E-Mail senden wenn konfiguriert
                    if (notificationData.send_email && evaluation.data.evaluation.suggested_channels?.includes('email')) {
                        try {
                            await base44.asServiceRole.integrations.Core.SendEmail({
                                to: notification.user_email,
                                subject: notification.title,
                                body: `${notification.message}\n\nPriorität: ${evaluation.data.evaluation.priority}\nRelevanz: ${evaluation.data.evaluation.relevance_score}/10\n\n${evaluation.data.evaluation.reasoning}`
                            });
                        } catch (emailError) {
                            console.error('Email send error:', emailError);
                        }
                    }
                }
            } catch (evalError) {
                console.error('Evaluation error:', evalError);
                // Bei Fehler trotzdem benachrichtigen, aber ohne KI-Bewertung
                const created = await base44.asServiceRole.entities.Notification.create({
                    user_email: notification.user_email,
                    type: notification.type,
                    title: notification.title,
                    message: notification.message,
                    related_entity_type: notification.related_entity_type,
                    is_read: false
                });
                evaluatedNotifications.push(created);
            }
        }

        return Response.json({
            success: true,
            notifications_created: evaluatedNotifications.length,
            notifications_evaluated: notifications.length,
            details: evaluatedNotifications,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error in intelligent notification system:', error);
        return Response.json({ 
            error: error.message || 'Failed to process notifications' 
        }, { status: 500 });
    }
});