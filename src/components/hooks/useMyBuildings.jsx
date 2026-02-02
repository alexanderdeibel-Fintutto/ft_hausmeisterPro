/**
 * Hook zum Laden aller Gebäude (eigene + zugewiesene)
 */

import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { useAccess } from './useAccess';

export function useMyBuildings() {
  const { accessType, buildings: assignedBuildings, canManageBuildings } = useAccess();
  const [ownBuildings, setOwnBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadBuildings();
  }, []);

  async function loadBuildings() {
    try {
      setLoading(true);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Nicht angemeldet');

      // Eigene Gebäude laden
      const { data: myData, error: myError } = await supabase
        .from('buildings')
        .select('*')
        .eq('created_by', user.id)
        .order('name', { ascending: true });

      if (myError) throw myError;
      setOwnBuildings(myData || []);

    } catch (err) {
      console.error('useMyBuildings error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Kombiniere eigene und zugewiesene Gebäude
  const allBuildings = [
    ...ownBuildings,
    ...(assignedBuildings || []).filter(assigned => 
      !ownBuildings.some(own => own.id === assigned.id)
    )
  ];

  return {
    buildings: allBuildings,
    ownBuildings,
    assignedBuildings: assignedBuildings || [],
    canManageBuildings,
    loading,
    error,
    refresh: loadBuildings,
    count: allBuildings.length
  };
}

export default useMyBuildings;