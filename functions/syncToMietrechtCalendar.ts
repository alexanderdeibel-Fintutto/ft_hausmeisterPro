import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { events, calendar_id } = await req.json();

    if (!events || !Array.isArray(events)) {
      return Response.json({ error: 'events array required' }, { status: 400 });
    }

    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');

    const createdEvents = [];

    for (const event of events) {
      if (!event.date) continue;

      const eventBody = {
        summary: event.title,
        description: event.description || `Mietrecht: ${event.type}`,
        start: {
          date: event.date, // YYYY-MM-DD format for all-day events
        },
        end: {
          date: event.date,
        },
        reminders: {
          useDefault: false,
          overrides: event.days_before_reminder ? [
            {
              method: 'email',
              minutes: event.days_before_reminder * 24 * 60
            },
            {
              method: 'popup',
              minutes: event.days_before_reminder * 24 * 60
            }
          ] : []
        }
      };

      const response = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/${calendar_id || 'primary'}/events`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(eventBody)
        }
      );

      if (response.ok) {
        const data = await response.json();
        createdEvents.push({
          title: event.title,
          calendar_event_id: data.id,
          status: 'synced'
        });
      } else {
        createdEvents.push({
          title: event.title,
          status: 'failed',
          error: await response.text()
        });
      }
    }

    return Response.json({
      success: true,
      synced_events: createdEvents
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});