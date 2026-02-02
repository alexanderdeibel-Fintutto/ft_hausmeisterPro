import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { backupId } = await req.json();

    // Get backup
    const backups = await base44.entities.Backup.filter({ id: backupId });
    if (!backups || backups.length === 0) {
      return Response.json({ error: 'Backup not found' }, { status: 404 });
    }

    const backup = backups[0];

    // Fetch backup file
    const response = await fetch(backup.file_url);
    const backupData = await response.json();

    // Restore data
    const restored = {
      cases: 0,
      documents: 0,
      appointments: 0
    };

    // Restore cases
    for (const caseItem of (backupData.cases || [])) {
      try {
        await base44.asServiceRole.entities.CaseStatus.create({
          ...caseItem,
          created_date: new Date().toISOString()
        });
        restored.cases++;
      } catch (err) {
        console.error('Error restoring case:', err);
      }
    }

    // Restore documents
    for (const doc of (backupData.documents || [])) {
      try {
        await base44.asServiceRole.entities.Document.create({
          ...doc,
          created_date: new Date().toISOString()
        });
        restored.documents++;
      } catch (err) {
        console.error('Error restoring document:', err);
      }
    }

    // Restore appointments
    for (const apt of (backupData.appointments || [])) {
      try {
        await base44.asServiceRole.entities.Appointment.create({
          ...apt,
          created_date: new Date().toISOString()
        });
        restored.appointments++;
      } catch (err) {
        console.error('Error restoring appointment:', err);
      }
    }

    return Response.json({
      success: true,
      restored
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});