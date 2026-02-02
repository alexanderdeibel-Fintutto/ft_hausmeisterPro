import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { taskId, triggerType } = body;

    // Fetch workflows that match this trigger
    const workflows = await base44.asServiceRole.entities.WorkflowRule.filter({
      trigger_type: triggerType,
      enabled: true
    });

    const results = [];

    for (const workflow of workflows) {
      try {
        // Execute workflow actions
        for (const action of workflow.actions || []) {
          const result = await executeAction(base44, action, { taskId, triggerType });
          results.push({ action: action.type, success: true, result });
        }

        // Log successful execution
        await base44.asServiceRole.entities.AuditLog.create({
          user_email: user.email,
          action: 'workflow_execution',
          entity_type: 'Workflow',
          entity_id: workflow.id,
          source_app: 'core',
          context: {
            workflow_name: workflow.name,
            trigger_type: triggerType,
            action_type: 'multi_action',
            success: true,
            duration: 0
          }
        });
      } catch (error) {
        // Log failed execution
        await base44.asServiceRole.entities.AuditLog.create({
          user_email: user.email,
          action: 'workflow_execution',
          entity_type: 'Workflow',
          entity_id: workflow.id,
          source_app: 'core',
          context: {
            workflow_name: workflow.name,
            trigger_type: triggerType,
            error: error.message,
            success: false
          }
        });
        results.push({ workflow: workflow.id, success: false, error: error.message });
      }
    }

    return Response.json({ executed: results.length, results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function executeAction(base44, action, context) {
  const { taskId, triggerType } = context;

  switch (action.type) {
    case 'send_email':
      return await base44.integrations.Core.SendEmail({
        to: action.config.recipient,
        subject: action.config.subject,
        body: action.config.body
      });

    case 'create_task':
      return await base44.entities.Task.create({
        title: action.config.title,
        description: action.config.description,
        org_id: action.config.org_id,
        building_id: action.config.building_id
      });

    case 'update_field':
      return await base44.entities.Task.update(taskId, {
        [action.config.field]: action.config.value
      });

    case 'notify_user':
      return await base44.asServiceRole.entities.Notification.create({
        user_email: action.config.user_email,
        type: 'workflow_action',
        title: action.config.title,
        message: action.config.message,
        source_app: 'core'
      });

    case 'webhook':
      return await fetch(action.config.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, triggerType, context: action.config })
      });

    default:
      throw new Error(`Unknown action type: ${action.type}`);
  }
}