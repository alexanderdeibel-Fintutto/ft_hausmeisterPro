import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { timeEntryId } = await req.json();

        // Zeiteintrag laden
        const timeEntry = await base44.asServiceRole.entities.TimeEntry.get(timeEntryId);
        if (!timeEntry) {
            return Response.json({ error: 'Time entry not found' }, { status: 404 });
        }

        // Projekt und Autor laden
        const project = await base44.asServiceRole.entities.Project.get(timeEntry.project_id);
        const author = await base44.asServiceRole.entities.User.get(timeEntry.created_by);

        if (!project) {
            return Response.json({ success: true, message: 'Project not found' });
        }

        // Team-Mitglieder finden
        const teamMembers = await base44.asServiceRole.entities.TeamMember.filter({
            team_id: project.team_id
        });

        const notificationsSent = [];

        // Benachrichtigungen an Team-Mitglieder (außer Autor)
        for (const member of teamMembers) {
            if (member.user_email !== timeEntry.created_by) {
                // Alert Config prüfen
                const configs = await base44.asServiceRole.entities.AlertConfig.filter({
                    user_email: member.user_email,
                    alert_type: 'team_performance',
                    is_enabled: true
                });

                if (configs.length > 0 && configs[0].notification_channels?.includes('in_app')) {
                    await base44.asServiceRole.entities.Notification.create({
                        user_email: member.user_email,
                        type: 'project_update',
                        title: 'Neuer Zeiteintrag im Team',
                        message: `${author?.full_name || timeEntry.created_by} hat ${(timeEntry.duration_minutes / 60).toFixed(1)}h zu "${project.name}" hinzugefügt`,
                        related_entity_type: 'TimeEntry',
                        related_entity_id: timeEntryId,
                        send_email: false
                    });
                    notificationsSent.push(member.user_email);
                }
            }
        }

        return Response.json({
            success: true,
            notificationsSent
        });

    } catch (error) {
        console.error('Team time entry notification error:', error);
        return Response.json({ 
            error: error.message 
        }, { status: 500 });
    }
});