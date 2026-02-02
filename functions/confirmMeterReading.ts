import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      reading_id,
      confirmed_value,
      was_manually_corrected
    } = await req.json();

    if (!reading_id) {
      return Response.json({ error: 'reading_id fehlt' }, { status: 400 });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_KEY');

    // Update Reading
    const updateData = {
      reading_value: confirmed_value,
      was_manually_corrected: was_manually_corrected,
      status: 'confirmed',
      confirmed_at: new Date().toISOString(),
      confirmed_by: user.id
    };

    const response = await fetch(`${supabaseUrl}/rest/v1/meter_readings?id=eq.${reading_id}`, {
      method: 'PATCH',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(updateData)
    });

    const updatedReading = await response.json();

    // Activity Log
    await fetch(`${supabaseUrl}/rest/v1/activity_logs`, {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        user_id: user.id,
        org_id: user.org_id,
        action: 'meter_reading_confirmed',
        entity_type: 'meter_reading',
        entity_id: reading_id,
        metadata: {
          was_manually_corrected: was_manually_corrected,
          confirmed_value: confirmed_value
        }
      })
    });

    return Response.json({
      success: true,
      reading: updatedReading[0]
    });

  } catch (error) {
    console.error('Confirm Error:', error);
    return Response.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
});