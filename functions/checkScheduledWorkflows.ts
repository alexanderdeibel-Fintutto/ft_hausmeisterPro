import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        // Get all active workflow rules with schedules
        const rules = await base44.asServiceRole.entities.WorkflowRule.filter({
            is_active: true,
            'schedule.enabled': true
        });

        const results = [];

        for (const rule of rules) {
            try {
                // Check due date approaching workflows
                if (rule.trigger_event === 'due_date_approaching') {
                    const checked = await checkDueDateWorkflows(base44, rule);
                    results.push({ rule: rule.name, checked });
                }

                // Check invitation expiration
                if (rule.trigger_event === 'invitation_expired') {
                    const checked = await checkInvitationExpiration(base44, rule);
                    results.push({ rule: rule.name, checked });
                }

                // Check inactive seats
                if (rule.trigger_event === 'seat_inactive') {
                    const checked = await checkInactiveSeats(base44, rule);
                    results.push({ rule: rule.name, checked });
                }
            } catch (error) {
                console.error(`Fehler bei Regel ${rule.name}:`, error);
                results.push({ rule: rule.name, error: error.message });
            }
        }

        return Response.json({
            success: true,
            results,
            rulesProcessed: rules.length
        });
    } catch (error) {
        console.error('Scheduled Workflow Check Fehler:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});

async function checkDueDateWorkflows(base44, rule) {
    const entityType = rule.entity_type;
    const daysBeforeValue = rule.conditions?.value || 1;

    // Calculate target date
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + Number(daysBeforeValue));
    const targetDateStr = targetDate.toISOString().split('T')[0];

    // Find entities with due dates
    let entities = [];
    if (entityType === 'MaintenanceTask') {
        entities = await base44.asServiceRole.entities.MaintenanceTask.filter({
            status: { $in: ['open', 'assigned', 'in_progress'] }
        });
    } else if (entityType === 'Task') {
        entities = await base44.asServiceRole.entities.Task.filter({
            status: { $in: ['todo', 'in_progress'] }
        });
    }

    // Filter by due date
    const dueEntities = entities.filter(e => {
        if (!e.due_date && !e.scheduled_date) return false;
        const dueDate = (e.due_date || e.scheduled_date).split('T')[0];
        return dueDate === targetDateStr;
    });

    // Execute workflow for each entity
    for (const entity of dueEntities) {
        await base44.asServiceRole.functions.invoke('executeWorkflow', {
            entityType,
            entityId: entity.id,
            newData: entity,
            eventType: 'due_date_check'
        });
    }

    return dueEntities.length;
}

async function checkInvitationExpiration(base44, rule) {
    const now = new Date().toISOString();
    
    const expiredInvitations = await base44.asServiceRole.entities.Invitation.filter({
        status: 'pending',
        expires_at: { $lt: now }
    });

    for (const invitation of expiredInvitations) {
        // Update status first
        await base44.asServiceRole.entities.Invitation.update(invitation.id, {
            status: 'expired'
        });

        // Execute workflow
        await base44.asServiceRole.functions.invoke('executeWorkflow', {
            entityType: 'Invitation',
            entityId: invitation.id,
            oldData: invitation,
            newData: { ...invitation, status: 'expired' },
            eventType: 'expiration_check'
        });
    }

    return expiredInvitations.length;
}

async function checkInactiveSeats(base44, rule) {
    const seats = await base44.asServiceRole.entities.SeatAllocation.filter({
        status: { $in: ['suspended', 'revoked'] }
    });

    for (const seat of seats) {
        await base44.asServiceRole.functions.invoke('executeWorkflow', {
            entityType: 'SeatAllocation',
            entityId: seat.id,
            newData: seat,
            eventType: 'status_check'
        });
    }

    return seats.length;
}