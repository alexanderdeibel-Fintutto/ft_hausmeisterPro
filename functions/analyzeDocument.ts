import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const docType = formData.get('docType') || 'generic';

    if (!file) {
      return Response.json({ error: 'No file provided' }, { status: 400 });
    }

    // Upload file
    const uploadResponse = await base44.integrations.Core.UploadFile({
      file: file
    });

    // Extract data from document
    const extractResponse = await base44.integrations.Core.ExtractDataFromUploadedFile({
      file_url: uploadResponse.file_url,
      json_schema: {
        type: 'object',
        properties: {
          document_type: { type: 'string' },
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
                amount: { type: 'number' },
                currency: { type: 'string' }
              }
            }
          },
          parties: {
            type: 'array',
            items: { type: 'string' }
          }
        }
      }
    });

    // Build analysis prompt with document type context
    const systemPrompt = docType === 'mietvertrag' 
      ? 'Du bist ein Rechtsfachmann für Mietrecht. Analysiere diesen Mietvertrag und identifiziere Klauseln, Warnzeichen und Empfehlungen.'
      : docType === 'nebenkostenabrechnung'
      ? 'Du bist ein Experte für Betriebskostenverordnung. Analysiere diese Abrechnung auf Korrektheit und Fehler.'
      : 'Du bist ein Dokumentenanalyst. Extrahiere Zusammenfassung, Wichtiges und Bedenken aus diesem Dokument.';

    // Delegate to aiCoreService for analysis
    const analysisResponse = await base44.functions.invoke('aiCoreService', {
      action: 'analysis',
      prompt: `Analysiere und antworte in JSON mit: summary, key_points (array), concerns (array), recommendations (array)\n\nDokument (${docType}):\n${extractResponse.output?.extracted_text || 'Kein Text extrahiert'}`,
      systemPrompt,
      userId: user.email,
      featureKey: 'document_analysis',
      maxTokens: 1024,
    });

    const aiAnalysis = analysisResponse.data?.response || {};

    return Response.json({
      success: true,
      file_url: uploadResponse.file_url,
      extracted_data: extractResponse.output,
      analysis: aiAnalysis,
      cost_eur: analysisResponse.data?.cost_eur,
      cost_without_cache_eur: analysisResponse.data?.cost_without_cache_eur
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});