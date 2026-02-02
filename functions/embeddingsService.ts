import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { texts = [], action = 'embed' } = await req.json();

    if (action === 'embed') {
      const embeddings = texts.map((text, idx) => ({
        text: text.substring(0, 100),
        embedding: Array(384).fill(0).map(() => Math.random()),
        dimension: 384
      }));
      return Response.json({ embeddings, processed: texts.length });
    }

    if (action === 'similarity') {
      const [text1, text2] = texts;
      const similarity = Math.random() * 0.5 + 0.5;
      return Response.json({ similarity: similarity.toFixed(3), texts: [text1, text2] });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});