import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, documentId, versionNumber, changeDescription } = await req.json();

    if (!action || !documentId) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (action === 'restore') {
      if (!versionNumber) {
        return Response.json({ error: 'Version number required' }, { status: 400 });
      }

      // Get the version to restore
      const versions = await base44.asServiceRole.entities.VersionHistory.filter({
        entity_id: documentId,
        version_number: versionNumber
      });

      if (!versions || versions.length === 0) {
        return Response.json({ error: 'Version not found' }, { status: 404 });
      }

      const versionToRestore = versions[0];

      // Get current document
      const docs = await base44.asServiceRole.entities.Document.filter({
        id: documentId
      });

      if (!docs || docs.length === 0) {
        return Response.json({ error: 'Document not found' }, { status: 404 });
      }

      const currentDoc = docs[0];

      // Restore the document
      await base44.asServiceRole.entities.Document.update(documentId, {
        file_url: versionToRestore.changes?.file_url || currentDoc.file_url,
        file_name: versionToRestore.changes?.file_name || currentDoc.file_name,
        mime_type: versionToRestore.changes?.mime_type || currentDoc.mime_type,
        file_size: versionToRestore.changes?.file_size || currentDoc.file_size
      });

      // Create new version entry for the restoration
      const allVersions = await base44.asServiceRole.entities.VersionHistory.filter({
        entity_id: documentId
      });

      const maxVersion = Math.max(...allVersions.map(v => v.version_number || 0), 0);

      await base44.asServiceRole.entities.VersionHistory.create({
        entity_type: 'Document',
        entity_id: documentId,
        version_number: maxVersion + 1,
        user_email: user.email,
        change_type: 'restored',
        change_summary: `Wiederhergestellt zu Version ${versionNumber}`,
        previous_values: { version_number: maxVersion },
        changes: {
          restored_from_version: versionNumber,
          file_url: versionToRestore.changes?.file_url,
          file_name: versionToRestore.changes?.file_name
        }
      });

      return Response.json({
        success: true,
        message: `Version ${versionNumber} wiederhergestellt`,
        newVersion: maxVersion + 1
      });
    }

    if (action === 'create_version') {
      const docs = await base44.asServiceRole.entities.Document.filter({
        id: documentId
      });

      if (!docs || docs.length === 0) {
        return Response.json({ error: 'Document not found' }, { status: 404 });
      }

      const doc = docs[0];
      const allVersions = await base44.asServiceRole.entities.VersionHistory.filter({
        entity_id: documentId
      });

      const nextVersion = Math.max(...allVersions.map(v => v.version_number || 0), 0) + 1;

      await base44.asServiceRole.entities.VersionHistory.create({
        entity_type: 'Document',
        entity_id: documentId,
        version_number: nextVersion,
        user_email: user.email,
        change_type: 'updated',
        change_summary: changeDescription || 'Dokument aktualisiert',
        changes: {
          file_url: doc.file_url,
          file_name: doc.file_name,
          file_size: doc.file_size,
          mime_type: doc.mime_type,
          title: doc.title
        },
        previous_values: {
          version_number: nextVersion - 1
        }
      });

      return Response.json({
        success: true,
        message: 'Version erstellt',
        versionNumber: nextVersion
      });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Version control error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});