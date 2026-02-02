import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { event, data } = await req.json();

    if (event.type !== 'create') {
      return Response.json({ success: true });
    }

    const approval = data;

    if (!approval.approval_chain || approval.approval_chain.length === 0) {
      return Response.json({ success: true });
    }

    // Get first approver
    const firstApprover = approval.approval_chain.find(a => a.step_order === 1);
    if (!firstApprover) {
      return Response.json({ success: true });
    }

    const approverEmail = firstApprover.user_id.includes('@') 
      ? firstApprover.user_id 
      : await getUserEmail(base44, firstApprover.user_id);

    if (!approverEmail) {
      return Response.json({ success: true });
    }

    await base44.integrations.Core.SendEmail({
      to: approverEmail,
      subject: `Genehmigung erforderlich: ${approval.title}`,
      body: `Hallo,\n\nfolgende Anfrage benötigt Ihre Genehmigung:\n\n${approval.title}\n\nTyp: ${approval.request_type}\nBeschreibung: ${approval.description || 'Keine'}\nBetrag: ${approval.amount ? '€' + approval.amount.toFixed(2) : 'Nicht zutreffend'}\n\nBitte melden Sie sich an, um die Anfrage zu genehmigen oder abzulehnen.\n\nViele Grüße,\nHausmeisterPro`
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error sending approval request email:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function getUserEmail(base44, userId) {
  try {
    const user = await base44.asServiceRole.entities.User.list();
    const found = user.find(u => u.id === userId);
    return found?.email;
  } catch {
    return null;
  }
}