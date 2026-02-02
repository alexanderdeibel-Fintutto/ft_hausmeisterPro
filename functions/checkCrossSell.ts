import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const APP_ID = 'hausmeisterpro';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { userMessage } = await req.json();

    if (!userMessage) {
      return Response.json({ success: true, recommendation: null });
    }

    const messageLower = userMessage.toLowerCase();

    // Supabase Client für direct queries
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_KEY');

    // Cross-Sell Triggers für diese App laden
    const triggersResponse = await fetch(
      `${supabaseUrl}/rest/v1/ai_cross_sell_triggers?from_app_id=eq.${APP_ID}&is_active=eq.true&order=priority.desc`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      }
    );

    const triggers = await triggersResponse.json();

    if (!Array.isArray(triggers) || triggers.length === 0) {
      return Response.json({ success: true, recommendation: null });
    }

    // Prüfen ob Keywords matchen
    for (const trigger of triggers) {
      const keywords = trigger.trigger_keywords || [];

      if (Array.isArray(keywords)) {
        const hasMatch = keywords.some(kw =>
          messageLower.includes(String(kw).toLowerCase())
        );

        if (hasMatch) {
          return Response.json({
            success: true,
            recommendation: {
              toApp: trigger.to_app_id,
              message: trigger.message_template,
            },
          });
        }
      }
    }

    return Response.json({ success: true, recommendation: null });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});