import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { event, data } = await req.json();

    if (event.type !== 'create') {
      return Response.json({ success: true });
    }

    const invoice = data;

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_KEY');
    
    const { createClient } = await import('npm:@supabase/supabase-js@2.39.0');
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch client details
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('name, email')
      .eq('id', invoice.client_id)
      .single();

    if (clientError || !client?.email) {
      return Response.json({ success: true });
    }

    await base44.integrations.Core.SendEmail({
      to: client.email,
      subject: `Neue Rechnung: ${invoice.invoice_number}`,
      body: `Hallo ${client.name},\n\nwir haben eine neue Rechnung für Sie erstellt:\n\nRechnungsnummer: ${invoice.invoice_number}\nBetrag: €${(invoice.total_amount || 0).toFixed(2)}\nFälligkeitsdatum: ${invoice.due_date ? new Date(invoice.due_date).toLocaleDateString('de-DE') : 'Unbegrenzt'}\n\nBitte überweisen Sie den Betrag auf unser Konto.\n\nViele Grüße,\nHausmeisterPro`
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error sending invoice email:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});