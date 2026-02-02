import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { conversationId, password = null, expiresInDays = null } = body;

    // Verifiziere dass der Nutzer die Konversation besitzt
    const conv = await base44.entities.MietrechtConversation.filter(
      { id: conversationId, user_id: user.id },
      undefined,
      1
    );

    if (!conv || conv.length === 0) {
      return Response.json({ error: 'Conversation not found' }, { status: 404 });
    }

    // Generiere eindeutigen Token
    const shareToken = crypto.randomUUID();

    let passwordHash = null;
    if (password) {
      const encoder = new TextEncoder();
      const data = encoder.encode(password);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      passwordHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000).toISOString()
      : null;

    // Erstelle Share-Record
    const share = await base44.entities.ConversationShare.create({
      conversation_id: conversationId,
      user_id: user.id,
      share_token: shareToken,
      password: passwordHash,
      password_required: !!password,
      expires_at: expiresAt,
      is_active: true
    });

    const shareUrl = `${Deno.env.get('APP_URL')}/shared/${shareToken}`;

    return Response.json({
      success: true,
      shareUrl,
      shareToken,
      shareId: share.id,
      password_required: !!password
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});