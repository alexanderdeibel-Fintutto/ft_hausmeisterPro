import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { task, action = 'create' } = await req.json();
    
    if (!task) {
      return Response.json({ error: 'Task is required' }, { status: 400 });
    }

    const clientId = Deno.env.get('GOOGLE_CALENDAR_CLIENT_ID');
    if (!clientId) {
      return Response.json({ error: 'Google Calendar not configured' }, { status: 500 });
    }

    // Get user's calendar token from their profile
    const userProfile = await base44.auth.updateMe({});
    const calendarToken = userProfile?.calendar_access_token;

    if (!calendarToken) {
      return Response.json({ 
        error: 'Calendar not connected. User needs to authorize calendar access.' 
      }, { status: 403 });
    }

    const googleCalendarApiUrl = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
    
    const eventData = {
      summary: task.title,
      description: task.description || '',
      start: {
        dateTime: task.due_date ? new Date(task.due_date).toISOString() : new Date().toISOString(),
        timeZone: 'Europe/Berlin'
      },
      end: {
        dateTime: task.due_date ? new Date(new Date(task.due_date).getTime() + 3600000).toISOString() : new Date(new Date().getTime() + 3600000).toISOString(),
        timeZone: 'Europe/Berlin'
      },
      location: task.building?.name || '',
      extendedProperties: {
        private: {
          taskId: task.id,
          taskStatus: task.status
        }
      }
    };

    let response;
    if (action === 'create' || action === 'update') {
      if (task.calendar_event_id && action === 'update') {
        // Update existing event
        response = await fetch(`${googleCalendarApiUrl}/${task.calendar_event_id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${calendarToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(eventData)
        });
      } else {
        // Create new event
        response = await fetch(googleCalendarApiUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${calendarToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(eventData)
        });
      }
    } else if (action === 'delete' && task.calendar_event_id) {
      response = await fetch(`${googleCalendarApiUrl}/${task.calendar_event_id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${calendarToken}`
        }
      });
    }

    if (!response.ok) {
      const error = await response.text();
      return Response.json({ error: `Google Calendar sync failed: ${error}` }, { status: response.status });
    }

    const eventResponse = action === 'delete' ? null : await response.json();
    
    return Response.json({
      success: true,
      eventId: eventResponse?.id || null,
      message: `Task ${action}d on Google Calendar`
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});