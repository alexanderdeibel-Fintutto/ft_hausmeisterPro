import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { event, data } = await req.json();

    if (event.type !== 'create' && event.type !== 'update') {
      return Response.json({ success: true });
    }

    const task = data;

    // Only send email if task is assigned
    if (!task.assigned_to) {
      return Response.json({ success: true });
    }

    // For updates, only send if assigned_to just changed
    if (event.type === 'update' && event.old_data?.assigned_to === task.assigned_to) {
      return Response.json({ success: true });
    }

    // Fetch user email (Note: assigned_to should be user email or ID - adjust as needed)
    const recipientEmail = task.assigned_to.includes('@') ? task.assigned_to : await getUserEmail(task.assigned_to);

    if (!recipientEmail) {
      return Response.json({ success: true });
    }

    await base44.integrations.Core.SendEmail({
      to: recipientEmail,
      subject: `Neue Aufgabe zugewiesen: ${task.title}`,
      body: `Hallo,\n\nIhnen wurde folgende Aufgabe zugewiesen:\n\n${task.title}\n\nBeschreibung: ${task.description || 'Keine'}\nFälligkeitsdatum: ${task.due_date ? new Date(task.due_date).toLocaleDateString('de-DE') : 'Kein Datum'}\nPriorität: ${task.priority || 'Normal'}\n\nBitte melden Sie sich an, um die Aufgabe zu bearbeiten.\n\nViele Grüße,\nHausmeisterPro`
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error sending task assignment email:', error);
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