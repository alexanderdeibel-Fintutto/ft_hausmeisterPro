import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      documentId,
      sourceApp,
      targetApp,
      sourceOrgId,
      targetOrgId,
      sharedWithEmail,
      accessLevel = 'view',
      expiresAt
    } = await req.json();

    // Get document from source app
    const document = await base44.entities.Document.get(documentId);

    if (!document) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Verify user owns the document
    if (document.created_by !== user.email) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Create cross-app share record
    const share = await base44.entities.DocumentShare.create({
      document_id: documentId,
      source_app: sourceApp,
      source_org_id: sourceOrgId,
      target_app: targetApp,
      target_org_id: targetOrgId,
      shared_with_email: sharedWithEmail.toLowerCase(),
      shared_with_user_id: sharedWithEmail.toLowerCase(),
      access_level: accessLevel,
      shared_by: user.email,
      shared_by_name: user.full_name,
      expires_at: expiresAt,
      status: 'active',
      is_cross_app: true
    });

    // Send notification
    await base44.integrations.Core.SendEmail({
      to: sharedWithEmail,
      subject: `Dokument "${document.title}" wurde mit dir aus ${sourceApp} geteilt`,
      body: `${user.full_name} hat das Dokument "${document.title}" mit dir geteilt.\n\nZugriffslevel: ${accessLevel}\n\nBesuch dein Portal: ${Deno.env.get('APP_URL')}`
    });

    return Response.json({
      success: true,
      share
    });
  } catch (error) {
    console.error('Cross-app share error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});