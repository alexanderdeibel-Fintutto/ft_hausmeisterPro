import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import useAuth from '../useAuth';

export default function useMultiOrgBuildings(orgIds) {
  const { user } = useAuth();
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orgIds?.length > 0 && user?.id) {
      loadBuildings();
    }
  }, [orgIds, user?.id]);

  async function loadBuildings() {
    try {
      const { data } = await supabase
        .from('buildings')
        .select('id, name, address, org_id')
        .in('org_id', orgIds)
        .order('name');

      setBuildings(data || []);
    } catch (err) {
      console.error('Error loading buildings:', err);
      setBuildings([]);
    } finally {
      setLoading(false);
    }
  }

  return { buildings, loading, refresh: loadBuildings };
}