import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * OCR Meter Reading Service
 * Extracts meter values from photos using AI
 */

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'POST only' }, { status: 405 });
    }

    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { file_url, meter_type, unit_id, org_id } = await req.json();

    if (!file_url || !meter_type) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Use AI to extract meter reading from image
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Extract the meter reading value from this ${meter_type} meter image. Return only the numeric value.`,
      file_urls: [file_url],
      response_json_schema: {
        type: 'object',
        properties: {
          reading_value: { type: 'number' },
          confidence: { type: 'number' }
        }
      }
    });

    if (!result.reading_value) {
      return Response.json({ error: 'Could not extract reading' }, { status: 400 });
    }

    // Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_KEY');
    
    const { createClient } = await import('npm:@supabase/supabase-js@2.39.0');
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get previous reading
    const { data: previousReadings } = await supabase
      .from('meter_readings')
      .select('reading_value')
      .eq('unit_id', unit_id)
      .eq('meter_type', meter_type)
      .order('reading_date', { ascending: false })
      .limit(1);

    const previousReading = previousReadings?.[0]?.reading_value || 0;

    // Create meter reading record
    const { data: reading, error: insertError } = await supabase
      .from('meter_readings')
      .insert({
        unit_id,
        org_id,
        meter_type,
        reading_date: new Date().toISOString().split('T')[0],
        reading_value: result.reading_value,
        previous_reading: previousReading,
        consumption: result.reading_value - previousReading,
        recorded_by: user.id,
        photo_url: file_url,
        notes: `OCR extracted (confidence: ${result.confidence})`
      })
      .select()
      .single();

    if (insertError) throw insertError;

    return Response.json({
      success: true,
      reading_id: reading?.[0]?.id || reading?.id,
      reading_value: result.reading_value,
      consumption: result.reading_value - previousReading,
      message: 'Meter reading created from OCR'
    });
  } catch (error) {
    console.error('OCR error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});