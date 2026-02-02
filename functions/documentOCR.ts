import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, fileUrl } = await req.json();

    // Fetch document file from URL
    const fileResponse = await fetch(fileUrl);
    const fileBuffer = await fileResponse.arrayBuffer();
    const base64File = btoa(String.fromCharCode(...new Uint8Array(fileBuffer)));

    // Call Claude for OCR/text extraction
    const ocrResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': Deno.env.get('ANTHROPIC_API_KEY'),
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4096,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'application/pdf',
                  data: base64File
                }
              },
              {
                type: 'text',
                text: 'Extrahiere den gesamten Text aus diesem Dokument. Behalte die Struktur bei und liste alle wichtigen Informationen auf.'
              }
            ]
          }
        ]
      })
    });

    const ocrData = await ocrResponse.json();
    const extractedText = ocrData.content[0].text;

    // Store extracted text in database
    await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Analysiere diesen extrahierten Text und identifiziere die Schlüsselinformationen: ${extractedText}`,
      response_json_schema: {
        type: 'object',
        properties: {
          keywords: { type: 'array', items: { type: 'string' } },
          summary: { type: 'string' },
          extracted_data: { type: 'object' }
        }
      }
    });

    return Response.json({
      success: true,
      extractedText,
      documentId
    });
  } catch (error) {
    console.error('OCR Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});