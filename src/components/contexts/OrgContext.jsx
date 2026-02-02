import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import useAuth from '../useAuth';

const OrgContext = createContext();

export function OrgProvider({ children }) {
    const { user } = useAuth();
    const [selectedOrgId, setSelectedOrgId] = useState(null);
    const [organizations, setOrganizations] = useState([]);
    const [loading, setLoading] = useState(true);

    // Organisationen laden
    useEffect(() => {
        if (!user?.email) {
            setLoading(false);
            return;
        }

        loadOrganizations();
    }, [user]);

    const loadOrganizations = async () => {
        try {
            setLoading(true);
            
            // Hole user_profile aus Supabase via email
            const { data: profile, error: profileError } = await supabase
                .from('user_profiles')
                .select('id')
                .eq('email', user.email)
                .maybeSingle();

            if (profileError) {
                console.error('Profile load error:', profileError);
                setLoading(false);
                return;
            }

            if (!profile) {
                console.log('No profile found for user:', user.email);
                setLoading(false);
                return;
            }

            // Hole Organisationen via seat_allocations
            const { data: seats, error: seatsError } = await supabase
                .from('seat_allocations')
                .select(`
                    seat_type,
                    org:org_id (
                        id,
                        name,
                        email,
                        phone,
                        street,
                        city
                    )
                `)
                .eq('user_id', profile.id)
                .eq('status', 'active');

            if (seatsError) {
                console.error('Seats load error:', seatsError);
                setLoading(false);
                return;
            }

            // Dedupliziere Orgs (User kann mehrere Seats in derselben Org haben)
            const orgMap = new Map();
            seats?.forEach(seat => {
                if (seat.org && !orgMap.has(seat.org.id)) {
                    orgMap.set(seat.org.id, {
                        ...seat.org,
                        seat_type: seat.seat_type
                    });
                }
            });

            const orgs = Array.from(orgMap.values());
            setOrganizations(orgs);

            // Auto-select if only one org
            if (orgs.length === 1) {
                setSelectedOrgId(orgs[0].id);
                localStorage.setItem('hausmeister_selected_org', orgs[0].id);
            } else if (orgs.length > 1) {
                // Load from localStorage
                const savedOrgId = localStorage.getItem('hausmeister_selected_org');
                if (savedOrgId && orgs.find(o => o.id === savedOrgId)) {
                    setSelectedOrgId(savedOrgId);
                }
            }
        } catch (error) {
            console.error('Error loading organizations:', error);
        } finally {
            setLoading(false);
        }
    };

    const selectOrg = (orgId) => {
        setSelectedOrgId(orgId);
        localStorage.setItem('hausmeister_selected_org', orgId);
    };

    const selectedOrg = organizations.find(o => o.id === selectedOrgId);

    return (
        <OrgContext.Provider value={{
            selectedOrgId,
            selectedOrg,
            organizations,
            loading,
            selectOrg,
            reloadOrganizations: loadOrganizations
        }}>
            {children}
        </OrgContext.Provider>
    );
}

export function useOrg() {
    const context = useContext(OrgContext);
    if (!context) {
        throw new Error('useOrg must be used within OrgProvider');
    }
    return context;
}