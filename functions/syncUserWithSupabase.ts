import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabaseUrl = 'https://aaefocdqgdgexkcrjhks.supabase.co';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_KEY');

const supabase = createClient(supabaseUrl, supabaseServiceKey);

Deno.serve(async (req) => {
    try {
        const { email, firstName, lastName } = await req.json();

        if (!email) {
            return Response.json({ 
                success: false, 
                error: 'E-Mail ist erforderlich' 
            }, { status: 400 });
        }

        const normalizedEmail = email.toLowerCase();

        // 1. Prüfe ob User existiert
        const { data: existingUser, error: selectError } = await supabase
            .from('user_profiles')
            .select('id')
            .eq('email', normalizedEmail)
            .single();

        if (existingUser) {
            // User existiert - UUID zurückgeben
            return Response.json({ 
                success: true, 
                supabase_user_id: existingUser.id,
                isNew: false 
            });
        }

        // 2. User existiert nicht - neu anlegen
        const { data: newUser, error: insertError } = await supabase
            .from('user_profiles')
            .insert({
                email: normalizedEmail,
                first_name: firstName || null,
                last_name: lastName || null,
                display_name: firstName ? `${firstName} ${lastName || ''}`.trim() : null,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            })
            .select('id')
            .single();

        if (insertError) {
            console.error('Supabase insert error:', insertError);
            return Response.json({ 
                success: false, 
                error: insertError.message 
            }, { status: 500 });
        }

        return Response.json({ 
            success: true, 
            supabase_user_id: newUser.id,
            isNew: true 
        });

    } catch (error) {
        console.error('Sync error:', error);
        return Response.json({ 
            success: false, 
            error: error.message 
        }, { status: 500 });
    }
});