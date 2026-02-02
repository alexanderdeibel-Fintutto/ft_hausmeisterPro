import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://aaefocdqgdgexkcrjhks.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZWZvY2RxZ2RnZXhrY3JqaGtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3NjA0NzAsImV4cCI6MjA4NDMzNjQ3MH0.qsLTEZo7shbafWY9w4Fo7is9GDW-1Af1wup_iCy2vVQ'
);

async function sendWebPush(subscription, payload) {
  try {
    const response = await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `key=${Deno.env.get('FCM_SERVER_KEY')}`
      },
      body: JSON.stringify({
        registration_ids: [subscription.token],
        notification: {
          title: payload.title,
          body: payload.body,
          icon: payload.icon || '/icon-192x192.png',
          click_action: payload.click_action
        },
        data: payload.data || {}
      })
    });

    return await response.json();
  } catch (error) {
    console.error('Error sending web push:', error);
    throw error;
  }
}

Deno.serve(async (req) => {
  try {
    const {
      userId,
      orgId,
      notificationType,
      title,
      body,
      taskId,
      taskTitle,
      priority
    } = await req.json();

    // Lade Benutzer-Benachrichtigungspräferenzen
    const { data: preferences, error: prefError } = await supabase
      .from('notification_preferences')
      .select('preferences')
      .eq('user_id', userId)
      .eq('org_id', orgId)
      .maybeSingle();

    if (prefError && prefError.code !== 'PGRST116') {
      throw prefError;
    }

    const userPreferences = preferences?.preferences || {};

    // Prüfe ob Benachrichtigungstyp aktiviert ist
    let shouldSend = true;
    if (notificationType === 'new_task_assignment' && !userPreferences.new_task_assignment) {
      shouldSend = false;
    } else if (notificationType === 'urgent_tasks' && !userPreferences.urgent_tasks) {
      shouldSend = false;
    } else if (notificationType === 'emergency_tasks' && !userPreferences.emergency_tasks) {
      shouldSend = false;
    } else if (notificationType === 'overdue_tasks' && !userPreferences.overdue_tasks) {
      shouldSend = false;
    } else if (notificationType === 'task_status_updates' && !userPreferences.task_status_updates) {
      shouldSend = false;
    }

    if (!shouldSend) {
      return Response.json({ skipped: true, reason: 'User preference disabled' });
    }

    // Prüfe Ruhezeiten (außer für Notfall)
    if (notificationType !== 'emergency_tasks' && userPreferences.quiet_hours_enabled) {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const startTime = userPreferences.quiet_hours_start;
      const endTime = userPreferences.quiet_hours_end;

      // Simple Zeit-Vergleich
      if (startTime < endTime) {
        if (currentTime >= startTime && currentTime <= endTime) {
          return Response.json({ skipped: true, reason: 'Quiet hours active' });
        }
      } else {
        // Ruhezeit über Mitternacht
        if (currentTime >= startTime || currentTime <= endTime) {
          return Response.json({ skipped: true, reason: 'Quiet hours active' });
        }
      }
    }

    // Lade Push-Subscriptions
    const { data: subscriptions, error: subError } = await supabase
      .from('push_subscriptions')
      .select('subscription')
      .eq('user_id', userId)
      .eq('org_id', orgId);

    if (subError) throw subError;

    if (!subscriptions || subscriptions.length === 0) {
      return Response.json({ error: 'No push subscriptions found' }, { status: 404 });
    }

    // Sende zu allen Subscriptions
    const results = [];
    for (const sub of subscriptions) {
      try {
        const result = await sendWebPush(sub.subscription, {
          title: title || 'HausmeisterPro',
          body: body,
          icon: priority === 'notfall' ? '/icon-emergency.png' : '/icon-192x192.png',
          click_action: `/tasks/${taskId}`,
          data: {
            notificationType,
            taskId,
            taskTitle,
            priority
          }
        });
        results.push({ success: true, result });
      } catch (error) {
        console.error('Error sending to subscription:', error);
        results.push({ success: false, error: error.message });
      }
    }

    // Speichere Benachrichtigungsprotokoll
    await supabase
      .from('notification_logs')
      .insert({
        user_id: userId,
        org_id: orgId,
        notification_type: notificationType,
        title: title,
        body: body,
        task_id: taskId,
        sent_at: new Date().toISOString(),
        success: results.some(r => r.success)
      });

    return Response.json({
      success: true,
      sent: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});