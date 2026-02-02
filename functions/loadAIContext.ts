import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const APP_ID = 'hausmeisterpro';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Supabase Client für direct queries
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_KEY');

    // App-Kontext laden (Prompts, Knowledge, Features, Cross-Sell)
    const appContextResponse = await fetch(
      `${supabaseUrl}/rest/v1/v_ai_app_context?app_id=eq.${APP_ID}`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      }
    );

    const appContext = await appContextResponse.json();

    // Alle Personas laden
    const personasResponse = await fetch(
      `${supabaseUrl}/rest/v1/v_ai_persona_context`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      }
    );

    const personas = await personasResponse.json();

    // System Prompts laden
    const promptsResponse = await fetch(
      `${supabaseUrl}/rest/v1/v_ai_system_prompts`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      }
    );

    const systemPrompts = await promptsResponse.json();

    return Response.json({
      success: true,
      appContext: Array.isArray(appContext) ? appContext[0] : appContext,
      personas: personas,
      systemPrompts: systemPrompts,
    });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});