import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const startDate = url.searchParams.get('startDate') || new Date().toISOString();
    const endDate = url.searchParams.get('endDate') || new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

    // Get user's calendar token from their profile
    const userProfile = await base44.auth.updateMe({});
    const calendarToken = userProfile?.calendar_access_token;

    if (!calendarToken) {
      return Response.json({ events: [] }); // Return empty if not connected
    }

    const googleCalendarApiUrl = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
    googleCalendarApiUrl.searchParams.append('timeMin', startDate);
    googleCalendarApiUrl.searchParams.append('timeMax', endDate);
    googleCalendarApiUrl.searchParams.append('singleEvents', 'true');
    googleCalendarApiUrl.searchParams.append('orderBy', 'startTime');

    const response = await fetch(googleCalendarApiUrl.toString(), {
      headers: {
        'Authorization': `Bearer ${calendarToken}`
      }
    });

    if (!response.ok) {
      console.error('Google Calendar API error:', response.statusText);
      return Response.json({ events: [] });
    }

    const data = await response.json();
    const events = data.items?.map(item => ({
      id: item.id,
      title: item.summary,
      description: item.description,
      start: item.start?.dateTime || item.start?.date,
      end: item.end?.dateTime || item.end?.date,
      location: item.location,
      source: 'google_calendar'
    })) || [];

    return Response.json({ events, success: true });

  } catch (error) {
    console.error('Error fetching calendar events:', error);
    return Response.json({ events: [], error: error.message }, { status: 500 });
  }
});