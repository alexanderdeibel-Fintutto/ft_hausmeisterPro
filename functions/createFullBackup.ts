import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { userId } = await req.json();

    // Fetch all user data
    const [cases, documents, appointments, comments] = await Promise.all([
      base44.entities.CaseStatus.filter({ user_id: userId }),
      base44.entities.Document.filter({ user_id: userId }),
      base44.entities.Appointment.filter({ user_id: userId }),
      base44.entities.CaseComment.filter({})
    ]);

    const backupData = {
      exported_at: new Date().toISOString(),
      cases: cases || [],
      documents: documents || [],
      appointments: appointments || [],
      comments: comments || [],
      total_items: (cases?.length || 0) + (documents?.length || 0) + (appointments?.length || 0)
    };

    const backupJson = JSON.stringify(backupData, null, 2);
    const blob = new Blob([backupJson], { type: 'application/json' });

    // Upload backup
    const uploadResult = await base44.integrations.Core.UploadFile({
      file: blob
    });

    return Response.json({
      file_url: uploadResult.file_url,
      file_size: blob.size,
      item_count: backupData.total_items
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});