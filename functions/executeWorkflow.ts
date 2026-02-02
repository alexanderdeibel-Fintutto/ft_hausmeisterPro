import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { entityType, entityId, oldData, newData, eventType } = await req.json();

        if (!entityType || !newData) {
            return Response.json({ error: 'entityType und newData erforderlich' }, { status: 400 });
        }

        // Get active workflow rules for this entity type
        const rules = await base44.asServiceRole.entities.WorkflowRule.filter({
            entity_type: entityType,
            is_active: true
        });

        const executedActions = [];

        for (const rule of rules) {
            // Check if trigger event matches
            const triggerMatches = checkTrigger(rule.trigger_event, oldData, newData, eventType);
            if (!triggerMatches) continue;

            // Check conditions
            const conditionsMet = await evaluateConditions(rule.conditions, newData, oldData);
            if (!conditionsMet) continue;

            // Execute actions
            for (const action of rule.actions) {
                try {
                    await executeAction(base44, action, entityType, entityId, newData);
                    executedActions.push({
                        rule: rule.name,
                        action: action.type,
                        success: true
                    });
                } catch (error) {
                    console.error(`Fehler bei Aktion ${action.type}:`, error);
                    executedActions.push({
                        rule: rule.name,
                        action: action.type,
                        success: false,
                        error: error.message
                    });
                }
            }

            // Update execution count
            await base44.asServiceRole.entities.WorkflowRule.update(rule.id, {
                execution_count: (rule.execution_count || 0) + 1,
                last_execution: new Date().toISOString()
            });
        }

        return Response.json({
            success: true,
            executedActions,
            rulesProcessed: rules.length
        });
    } catch (error) {
        console.error('Workflow-Fehler:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});

function checkTrigger(triggerEvent, oldData, newData, eventType) {
    switch (triggerEvent) {
        case 'status_change':
            return oldData?.status !== newData.status;
        case 'priority_change':
            return oldData?.priority !== newData.priority;
        case 'assignment':
            return !oldData || oldData.assigned_to !== newData.assigned_to;
        case 'due_date_approaching':
            return eventType === 'due_date_check';
        case 'due_date_passed':
            return eventType === 'due_date_check' && new Date(newData.due_date) < new Date();
        case 'creation':
            return !oldData;
        case 'invitation_expired':
            return newData.status === 'expired';
        case 'seat_inactive':
            return newData.status === 'suspended' || newData.status === 'revoked';
        default:
            return false;
    }
}

async function evaluateConditions(conditions, newData, oldData) {
    if (!conditions) return true;

    const { field, operator, value } = conditions;
    const fieldValue = newData[field];

    switch (operator) {
        case 'equals':
            return fieldValue === value;
        case 'not_equals':
            return fieldValue !== value;
        case 'contains':
            return String(fieldValue || '').includes(value);
        case 'greater_than':
            return Number(fieldValue) > Number(value);
        case 'less_than':
            return Number(fieldValue) < Number(value);
        case 'in':
            return Array.isArray(value) && value.includes(fieldValue);
        case 'days_before':
            if (!fieldValue) return false;
            const targetDate = new Date(fieldValue);
            const today = new Date();
            const daysUntil = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24));
            return daysUntil === Number(value);
        default:
            return false;
    }
}

async function executeAction(base44, action, entityType, entityId, entityData) {
    switch (action.type) {
        case 'send_email': {
            const { recipient, subject, body } = action.parameters;
            const recipientEmail = recipient || entityData.created_by || entityData.email;
            
            await base44.asServiceRole.integrations.Core.SendEmail({
                to: recipientEmail,
                subject: subject || 'Workflow-Benachrichtigung',
                body: renderTemplate(body, entityData)
            });
            break;
        }

        case 'send_notification': {
            const { user_email, title, message } = action.parameters;
            const recipientEmail = user_email || entityData.created_by;
            
            await base44.asServiceRole.entities.Notification.create({
                user_email: recipientEmail,
                type: 'workflow_trigger',
                title: title || 'Workflow-Benachrichtigung',
                message: renderTemplate(message, entityData),
                related_entity_type: entityType,
                related_entity_id: entityId
            });
            break;
        }

        case 'assign_user': {
            const { user_email } = action.parameters;
            if (entityType === 'MaintenanceTask' || entityType === 'Task') {
                await base44.asServiceRole.entities[entityType].update(entityId, {
                    assigned_to: user_email
                });
            }
            break;
        }

        case 'set_priority': {
            const { priority } = action.parameters;
            if (entityType === 'MaintenanceTask' || entityType === 'Task') {
                await base44.asServiceRole.entities[entityType].update(entityId, { priority });
            }
            break;
        }

        case 'set_status': {
            const { status } = action.parameters;
            await base44.asServiceRole.entities[entityType].update(entityId, { status });
            break;
        }

        case 'update_seat_status': {
            const { status } = action.parameters;
            if (entityType === 'SeatAllocation') {
                await base44.asServiceRole.entities.SeatAllocation.update(entityId, { 
                    status,
                    revoked_at: status === 'revoked' ? new Date().toISOString() : undefined
                });
            }
            break;
        }

        case 'revoke_invitation': {
            if (entityType === 'Invitation') {
                await base44.asServiceRole.entities.Invitation.update(entityId, { 
                    status: 'revoked'
                });
            }
            break;
        }

        case 'add_comment': {
            const { comment } = action.parameters;
            if (entityType === 'MaintenanceTask' && base44.asServiceRole.entities.TaskComment) {
                await base44.asServiceRole.entities.TaskComment.create({
                    task_id: entityId,
                    author_email: 'system@workflow',
                    content: renderTemplate(comment, entityData)
                });
            }
            break;
        }

        case 'trigger_webhook': {
            const { webhook_url, payload_template } = action.parameters;
            const payload = payload_template ? JSON.parse(renderTemplate(JSON.stringify(payload_template), entityData)) : entityData;
            
            await fetch(webhook_url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    event: 'workflow_triggered',
                    entityType,
                    entityId,
                    data: payload
                })
            });
            break;
        }

        default:
            console.warn(`Unbekannter Aktionstyp: ${action.type}`);
    }
}

function renderTemplate(template, data) {
    if (!template) return '';
    let result = template;
    
    // Replace {{field}} placeholders
    Object.keys(data).forEach(key => {
        const placeholder = `{{${key}}}`;
        result = result.replace(new RegExp(placeholder, 'g'), data[key] || '');
    });
    
    return result;
}