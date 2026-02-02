import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_SERVICE_KEY')
);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { invitationId } = await req.json();

    if (!invitationId) {
      return Response.json({ 
        error: 'InvitationId erforderlich' 
      }, { status: 400 });
    }

    // Org aus Supabase holen
    const { data: orgMember } = await supabase
      .from('organization_members')
      .select('organization_id')
      .eq('user_id', user.supabase_user_id)
      .eq('is_primary', true)
      .single();

    if (!orgMember) {
      return Response.json({ error: 'Keine Organisation gefunden' }, { status: 404 });
    }

    const orgId = orgMember.organization_id;

    // Einladung laden und prüfen
    const invitations = await base44.entities.Invitation.filter({ 
      id: invitationId,
      org_id: orgId
    });

    if (!invitations || invitations.length === 0) {
      return Response.json({ 
        success: false,
        error: 'Einladung nicht gefunden' 
      });
    }

    const invitation = invitations[0];

    if (invitation.status !== 'pending') {
      return Response.json({ 
        success: false,
        error: 'Nur ausstehende Einladungen können widerrufen werden' 
      });
    }

    // Einladung widerrufen
    await base44.entities.Invitation.update(invitationId, {
      status: 'revoked'
    });

    return Response.json({ 
      success: true
    });

  } catch (error) {
    console.error('Error revoking invitation:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});