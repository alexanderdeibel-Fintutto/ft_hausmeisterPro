import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const context = body.context || {};

    // Get user's recent activities
    const tasks = await base44.entities.Task.filter({ created_by: user.email }, '-updated_date', 20);
    const documents = await base44.entities.Document.filter({ uploaded_by: user.email }, '-updated_date', 10);

    const recommendations = [];

    // Recommendation 1: Complete pending tasks
    const pendingTasks = tasks.filter(t => t.status !== 'completed');
    if (pendingTasks.length > 5) {
      recommendations.push({
        id: 'complete_tasks',
        title: 'Abschließen Sie ausstehende Aufgaben',
        description: `Sie haben ${pendingTasks.length} unvollendete Aufgaben. Dies könnte die Produktivität beeinträchtigen.`,
        reason: 'Basierend auf Ihren überdue tasks',
        action: 'view_tasks'
      });
    }

    // Recommendation 2: Archive old documents
    if (documents.length > 50) {
      recommendations.push({
        id: 'archive_docs',
        title: 'Alte Dokumente archivieren',
        description: 'Sie haben viele Dokumente. Archivieren Sie alte Dateien für bessere Leistung.',
        reason: 'Über 50 Dokumente gefunden',
        action: 'manage_documents'
      });
    }

    // Recommendation 3: Update profile
    if (!context.profileComplete) {
      recommendations.push({
        id: 'update_profile',
        title: 'Profil vervollständigen',
        description: 'Bitte vervollständigen Sie Ihr Profil für bessere Personalisierung.',
        reason: 'Wichtig für System-Optimierung',
        action: 'edit_profile'
      });
    }

    // Recommendation 4: Review recent activity
    if (tasks.length === 0 && documents.length === 0) {
      recommendations.push({
        id: 'get_started',
        title: 'Erste Schritte',
        description: 'Erstellen Sie Ihre erste Aufgabe oder laden Sie ein Dokument hoch.',
        reason: 'Zu Beginn',
        action: 'create_task'
      });
    }

    return Response.json({ 
      recommendations,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});