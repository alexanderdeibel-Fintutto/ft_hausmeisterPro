import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_KEY');
    
    const { createClient } = await import('npm:@supabase/supabase-js@2.39.0');
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get all maintenance schedules due in next 7 days
    const { data: schedules, error: schedulesError } = await supabase
      .from('maintenance_schedules')
      .select(`
        *,
        user_profiles!assigned_to(email)
      `)
      .eq('is_active', true)
      .not('next_due', 'is', null);

    if (schedulesError) throw schedulesError;

    let processedCount = 0;

    for (const schedule of schedules || []) {
      const nextDue = new Date(schedule.next_due);
      const today = new Date();
      const daysUntilDue = Math.ceil((nextDue - today) / (1000 * 60 * 60 * 24));

      // Send reminder if due within 7 days
      if (daysUntilDue <= 7 && daysUntilDue > 0) {
        const assigneeEmail = schedule.user_profiles?.email;
        if (!assigneeEmail) continue;

        // Create notification
        const { error: notifError } = await supabase
          .from('notification_logs')
          .insert({
            user_id: schedule.assigned_to,
            notification_type: 'deadline_reminder',
            title: `Wartung fällig: ${schedule.description}`,
            message: `${schedule.description} ist am ${nextDue.toLocaleDateString('de-DE')} fällig.`,
            related_entity_type: 'MaintenanceSchedule',
            related_entity_id: schedule.id,
            sent_via: 'email',
            delivery_status: 'pending'
          });

        // Send email notification
        await base44.integrations.Core.SendEmail({
          to: assigneeEmail,
          subject: `Wartungserinnerung: ${schedule.description}`,
          body: `Hallo,\n\nDie folgende Wartung ist am ${nextDue.toLocaleDateString('de-DE')} fällig:\n\n${schedule.description}\n\nBitte planen Sie die Wartung rechtzeitig.\n\nViele Grüße,\nHausmeisterPro`
        });

        processedCount++;
      }
    }

    return Response.json({ success: true, processed: processedCount });
  } catch (error) {
    console.error('Error sending maintenance reminders:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});