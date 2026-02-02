import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_KEY');
    
    const { createClient } = await import('npm:@supabase/supabase-js@2.39.0');
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get all unpaid invoices older than 14 days
    const { data: invoices, error: invoicesError } = await supabase
      .from('invoices')
      .select('*, clients(name, email)')
      .neq('status', 'paid')
      .not('due_date', 'is', null);

    if (invoicesError) throw invoicesError;

    const overdueInvoices = invoices.filter(inv => {
      if (!inv.due_date) return false;
      const daysOverdue = Math.floor(
        (new Date() - new Date(inv.due_date)) / (1000 * 60 * 60 * 24)
      );
      return daysOverdue > 14;
    });

    let sentCount = 0;

    for (const invoice of overdueInvoices) {
      const client = invoice.clients;
      if (!client?.email) continue;

      const daysOverdue = Math.floor(
        (new Date() - new Date(invoice.due_date)) / (1000 * 60 * 60 * 24)
      );

      const daysOverdue = Math.floor(
        (new Date() - new Date(invoice.due_date)) / (1000 * 60 * 60 * 24)
      );

      await base44.integrations.Core.SendEmail({
        to: client.email,
        subject: `Zahlungserinnerung: Rechnung ${invoice.invoice_number}`,
        body: `Hallo ${client.name},\n\ndie folgende Rechnung ist bereits ${daysOverdue} Tage überfällig:\n\nRechnungsnummer: ${invoice.invoice_number}\nBetrag: €${(invoice.total_amount || 0).toFixed(2)}\nFälligkeitsdatum: ${new Date(invoice.due_date).toLocaleDateString('de-DE')}\n\nBitte begleichen Sie die Zahlung umgehend.\n\nViele Grüße,\nHausmeisterPro`
      });

      sentCount++;
    }

    return Response.json({ success: true, sent: sentCount });
  } catch (error) {
    console.error('Error sending payment reminder emails:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});