import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { projectId, phaseId, type, currentSpent, budget, percentage } = await req.json();

        if (!projectId) {
            return Response.json({ error: 'Project ID required' }, { status: 400 });
        }

        // Projekt laden
        const project = await base44.asServiceRole.entities.Project.get(projectId);
        if (!project) {
            return Response.json({ error: 'Project not found' }, { status: 404 });
        }

        // Team-Mitglieder laden
        const teamMembers = await base44.asServiceRole.entities.TeamMember.filter({
            team_id: project.team_id
        });

        // Budget-Alert erstellen
        const severityMap = {
            '80': 'medium',
            '90': 'high',
            '100': 'critical'
        };

        const alert = await base44.asServiceRole.entities.BudgetAlert.create({
            project_id: projectId,
            phase_id: phaseId,
            alert_type: 'budget_warning',
            severity: severityMap[percentage] || 'medium',
            message: `Budget zu ${percentage}% ausgeschöpft (${currentSpent.toFixed(2)} € von ${budget.toFixed(2)} €)`,
            threshold_percentage: parseInt(percentage),
            current_percentage: (currentSpent / budget) * 100
        });

        // Benachrichtigungen an alle Team-Mitglieder
        const notifications = [];
        for (const member of teamMembers) {
            const notification = await base44.asServiceRole.entities.Notification.create({
                user_email: member.user_email,
                type: 'project_update',
                title: `Budget-Warnung: ${project.name}`,
                message: `Das ${phaseId ? 'Phasen-' : 'Projekt-'}Budget ist zu ${percentage}% ausgeschöpft. Aktuell: ${currentSpent.toFixed(2)} € von ${budget.toFixed(2)} €`,
                related_entity_type: 'BudgetAlert',
                related_entity_id: alert.id,
                send_email: percentage >= 90
            });

            notifications.push(notification);

            // E-Mail bei kritischen Warnungen (90% oder mehr)
            if (percentage >= 90) {
                try {
                    await base44.asServiceRole.integrations.Core.SendEmail({
                        to: member.user_email,
                        subject: `⚠️ Budget-Warnung: ${project.name}`,
                        body: `
Hallo,

das Budget für ${phaseId ? 'eine Phase des Projekts' : 'das Projekt'} "${project.name}" ist kritisch:

- Aktuell ausgegeben: ${currentSpent.toFixed(2)} €
- Budget: ${budget.toFixed(2)} €
- Ausschöpfung: ${percentage}%

Bitte überprüfen Sie die Ausgaben und ergreifen Sie ggf. Maßnahmen.

Mit freundlichen Grüßen
                        `
                    });
                } catch (emailError) {
                    console.error('Failed to send email:', emailError);
                }
            }
        }

        return Response.json({
            success: true,
            alert,
            notificationsSent: notifications.length
        });

    } catch (error) {
        console.error('Notify budget stakeholders error:', error);
        return Response.json({ 
            error: error.message 
        }, { status: 500 });
    }
});