import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { actionId, actionType } = body;

    // Parse action ID to get entity ID
    const parts = actionId.split('_');
    const entityId = parts[parts.length - 1];

    let result = { success: false };

    // Execute based on action type
    switch (actionType) {
      case 'complete_task':
        await base44.entities.Task.update(entityId, {
          status: 'completed',
          completed_at: new Date().toISOString(),
          completed_by: user.email
        });
        result.success = true;
        result.message = 'Aufgabe abgeschlossen';
        break;

      case 'start_task':
        await base44.entities.Task.update(entityId, {
          status: 'in_progress',
          assigned_to: user.email,
          started_at: new Date().toISOString()
        });
        result.success = true;
        result.message = 'Aufgabe gestartet';
        break;

      case 'archive_task':
        // Archive by marking as completed or moving to archive
        await base44.entities.Task.update(entityId, {
          status: 'completed'
        });
        result.success = true;
        result.message = 'Aufgabe archiviert';
        break;

      default:
        result.message = 'Unbekannter Aktionstyp';
    }

    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message, success: false }, { status: 500 });
  }
});