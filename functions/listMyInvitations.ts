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

    const { status, seatType } = await req.json();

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

    // Filter aufbauen
    const filter = { org_id: orgId };
    if (status) filter.status = status;

    // Einladungen laden
    let invitations = await base44.entities.Invitation.filter(filter);

    // Nach seatType filtern falls angegeben
    if (seatType) {
      invitations = invitations.filter(inv => 
        inv.metadata?.seatType === seatType
      );
    }

    // Sortieren nach Erstelldatum (neueste zuerst)
    invitations.sort((a, b) => 
      new Date(b.created_date) - new Date(a.created_date)
    );

    return Response.json({ 
      success: true,
      invitations
    });

  } catch (error) {
    console.error('Error listing invitations:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});