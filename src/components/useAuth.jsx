import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

export default function useAuth() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        initAuth();
    }, []);

    const initAuth = async () => {
        try {
            const isAuth = await base44.auth.isAuthenticated();
            
            if (isAuth) {
                const currentUser = await base44.auth.me();
                setUser(currentUser);

                // Supabase-Sync falls noch nicht vorhanden
                if (currentUser && currentUser.email && !currentUser.supabase_user_id) {
                    await syncWithSupabase(currentUser);
                }
            }
        } catch (error) {
            console.error('Auth initialization failed:', error);
        } finally {
            setLoading(false);
        }
    };

    const syncWithSupabase = async (currentUser) => {
        try {
            const response = await base44.functions.invoke('syncUserWithSupabase', {
                email: currentUser.email,
                firstName: currentUser.first_name || currentUser.firstName || currentUser.full_name?.split(' ')[0],
                lastName: currentUser.last_name || currentUser.lastName || currentUser.full_name?.split(' ')[1]
            });

            if (response?.data?.success) {
                // Supabase UUID auf Base44 User speichern
                await base44.auth.updateMe({ 
                    supabase_user_id: response.data.supabase_user_id 
                });

                // User-State aktualisieren
                const updatedUser = await base44.auth.me();
                setUser(updatedUser);
            }
        } catch (error) {
            console.log('Supabase sync skipped:', error.message);
            // Fehler nicht werfen, damit die App trotzdem lädt
        }
    };

    const logout = async () => {
        try {
            await base44.auth.logout();
            setUser(null);
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const refreshProfile = async () => {
        try {
            const currentUser = await base44.auth.me();
            setUser(currentUser);
        } catch (error) {
            console.error('Profile refresh failed:', error);
        }
    };

    return {
        user,
        supabaseProfile: user, // Für Kompatibilität mit bestehendem Code
        loading,
        logout,
        refreshProfile,
        isAuthenticated: !!user
    };
}