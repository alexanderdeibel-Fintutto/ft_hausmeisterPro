import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { orgId, syncAction, documentIds } = await req.json();

    // Get documents for offline sync
    let documents;
    if (documentIds && documentIds.length > 0) {
      documents = await Promise.all(
        documentIds.map(id => base44.entities.Document.get(id))
      );
    } else {
      documents = await base44.entities.Document.filter({
        org_id: orgId,
        visibility: ['team', 'public']
      });
    }

    // Prepare sync package
    const syncPackage = {
      timestamp: new Date().toISOString(),
      user_email: user.email,
      documents: documents.map(doc => ({
        id: doc.id,
        title: doc.title,
        description: doc.description,
        file_url: doc.file_url,
        file_name: doc.file_name,
        mime_type: doc.mime_type,
        document_type: doc.document_type,
        tags: doc.tags || [],
        visibility: doc.visibility,
        created_date: doc.created_date,
        file_size: doc.file_size
      }))
    };

    // Store sync state
    await base44.asServiceRole.integrations.Core.UploadFile({
      file: JSON.stringify(syncPackage)
    });

    return Response.json({
      success: true,
      documentsCount: documents.length,
      lastSync: new Date().toISOString()
    });
  } catch (error) {
    console.error('Offline Sync Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});