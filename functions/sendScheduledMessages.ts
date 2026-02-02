import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://aaefocdqgdgexkcrjhks.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZWZvY2RxZ2RnZXhrY3JqaGtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3NjA0NzAsImV4cCI6MjA4NDMzNjQ3MH0.qsLTEZo7shbafWY9w4Fo7is9GDW-1Af1wup_iCy2vVQ'
);

Deno.serve(async (req) => {
  try {
    // Hole alle geplanten Nachrichten, deren Zeit gekommen ist
    const now = new Date().toISOString();

    const { data: scheduledMessages, error: fetchError } = await supabase
      .from('scheduled_messages')
      .select('*')
      .eq('status', 'scheduled')
      .lte('scheduled_at', now)
      .order('scheduled_at', { ascending: true });

    if (fetchError) throw fetchError;

    if (!scheduledMessages || scheduledMessages.length === 0) {
      return Response.json({ processed: 0 });
    }

    let processed = 0;

    // Verarbeite jede geplante Nachricht
    for (const msg of scheduledMessages) {
      try {
        // Erstelle die Nachricht als Broadcast
        const { error: insertError } = await supabase
          .from('group_messages')
          .insert({
            building_id: msg.building_id,
            org_id: msg.org_id,
            sender_email: msg.sender_email,
            sender_name: 'Hausmeister',
            message: msg.message,
            is_broadcast: true,
            priority: msg.priority,
            read_by: [msg.sender_email]
          });

        if (insertError) throw insertError;

        // Markiere Nachricht als gesendet
        const { error: updateError } = await supabase
          .from('scheduled_messages')
          .update({ status: 'sent', sent_at: new Date().toISOString() })
          .eq('id', msg.id);

        if (updateError) throw updateError;

        processed++;

        // Sende Push-Benachrichtigungen an Mieter
        await sendBroadcastNotifications(
          msg.building_id,
          msg.message,
          msg.priority,
          msg.sender_email
        );
      } catch (error) {
        console.error(`Error processing scheduled message ${msg.id}:`, error);

        // Markiere als fehlgeschlagen
        await supabase
          .from('scheduled_messages')
          .update({ status: 'failed', error: error.message })
          .eq('id', msg.id);
      }
    }

    return Response.json({ processed, total: scheduledMessages.length });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function sendBroadcastNotifications(buildingId, message, priority, senderEmail) {
  try {
    // Hole alle Mieter des Gebäudes
    const { data: units, error: unitsError } = await supabase
      .from('units')
      .select('id')
      .eq('building_id', buildingId);

    if (unitsError) throw unitsError;

    if (!units || units.length === 0) return;

    // Hole alle Mieter dieser Einheiten
    const unitIds = units.map(u => u.id);
    const { data: tenants, error: tenantsError } = await supabase
      .from('tenants')
      .select('user_id, email')
      .in('unit_id', unitIds);

    if (tenantsError) throw tenantsError;

    // Sende Benachrichtigungen
    const notificationTitle = priority === 'emergency'
      ? '🚨 NOTFALL-ANKÜNDIGUNG'
      : priority === 'high'
      ? '⚠️ Wichtige Ankündigung'
      : '📢 Neue Ankündigung';

    for (const tenant of tenants || []) {
      if (tenant.email === senderEmail) continue;

      try {
        await fetch(`${Deno.env.get('BASE44_URL')}/api/functions/sendPushNotification`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: tenant.user_id,
            notificationType: 'broadcast',
            title: notificationTitle,
            body: message.substring(0, 100),
            priority: priority
          })
        });
      } catch (error) {
        console.error(`Error sending notification to ${tenant.email}:`, error);
      }
    }
  } catch (error) {
    console.error('Error sending broadcast notifications:', error);
  }
}