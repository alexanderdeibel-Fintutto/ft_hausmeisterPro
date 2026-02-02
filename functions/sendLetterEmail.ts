import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { letterText, recipientEmail, letterType = 'complaint', subject } = body;

    if (!letterText || !recipientEmail) {
      return Response.json(
        { error: 'letterText und recipientEmail erforderlich' },
        { status: 400 }
      );
    }

    const letterTypeLabels = {
      complaint: 'Beschwerde-/Mängelrüge',
      rent_deposit: 'Kaution-Rückforderung',
      eviction_objection: 'Kündigungs-Widerspruch'
    };

    const emailSubject = subject || `Mietrecht Brief: ${letterTypeLabels[letterType]}`;

    const emailBody = `
Sehr geehrte Damen und Herren,

anbei übermittle ich Ihnen einen von mir generierten Mietrecht-Brief über das Mietrecht-Assistent-Tool.

---

${letterText}

---

Mit freundlichen Grüßen,
${user.full_name}
${user.email}
    `.trim();

    await base44.integrations.Core.SendEmail({
      to: recipientEmail,
      subject: emailSubject,
      body: emailBody,
      from_name: `${user.full_name} (Mietrecht Assistent)`
    });

    return Response.json({
      success: true,
      message: 'Brief erfolgreich versendet'
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});