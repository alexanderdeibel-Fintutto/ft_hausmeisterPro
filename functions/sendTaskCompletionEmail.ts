import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { event, data } = await req.json();

    if (event.type !== 'update') {
      return Response.json({ success: true });
    }

    const task = data;
    const oldStatus = event.old_data?.status;

    // Only send email if status changed to completed
    if (oldStatus === 'completed' || task.status !== 'completed') {
      return Response.json({ success: true });
    }

    // Notify assigned_by user
    if (!task.assigned_by) {
      return Response.json({ success: true });
    }

    const recipientEmail = task.assigned_by.includes('@') ? task.assigned_by : await getUserEmail(task.assigned_by);

    if (!recipientEmail) {
      return Response.json({ success: true });
    }

    await base44.integrations.Core.SendEmail({
      to: recipientEmail,
      subject: `Aufgabe abgeschlossen: ${task.title}`,
      body: `Hallo,\n\ndie folgende Aufgabe wurde abgeschlossen:\n\n${task.title}\n\nAbgeschlossen von: ${task.completed_by || 'System'}\nAbgeschlossen am: ${task.completed_at ? new Date(task.completed_at).toLocaleDateString('de-DE') : 'Unbekannt'}\n\nAbschlussnotizen:\n${task.completion_notes || 'Keine'}\n\nViele Grüße,\nHausmeisterPro`
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error sending task completion email:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function getUserEmail(userId) {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_KEY');
    
    const { createClient } = await import('npm:@supabase/supabase-js@2.39.0');
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: user, error } = await supabase
      .from('user_profiles')
      .select('email')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return user?.email;
  } catch {
    return null;
  }
}