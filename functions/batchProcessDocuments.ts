import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const files = formData.getAll('files');
    const docType = formData.get('docType') || 'generic';

    if (!files || files.length === 0) {
      return Response.json({ error: 'No files provided' }, { status: 400 });
    }

    const results = [];

    // Verarbeite jede Datei
    for (const file of files) {
      try {
        // Upload
        const uploadResponse = await base44.integrations.Core.UploadFile({
          file: file
        });

        // Extract
        const extractResponse = await base44.integrations.Core.ExtractDataFromUploadedFile({
          file_url: uploadResponse.file_url,
          json_schema: {
            type: 'object',
            properties: {
              extracted_text: { type: 'string' },
              dates: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string' },
                    date: { type: 'string' }
                  }
                }
              },
              amounts: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string' },
                    amount: { type: 'number' }
                  }
                }
              }
            }
          }
        });

        results.push({
          filename: file.name,
          success: true,
          file_url: uploadResponse.file_url,
          extracted_data: extractResponse.output
        });
      } catch (err) {
        results.push({
          filename: file.name,
          success: false,
          error: err.message
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failureCount = results.filter(r => !r.success).length;

    return Response.json({
      success: true,
      total: results.length,
      successful: successCount,
      failed: failureCount,
      results
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});