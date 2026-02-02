import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, MapPin, Home, AlertCircle } from 'lucide-react';
import useAuth from '../components/useAuth';
import { getUserOrgs } from '../components/services/supabase';
import { getOrgBuildings, getBuildingUnits } from '../components/services/hausmeister';

export default function Buildings() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  
  const orgId = searchParams.get('orgId');
  const [org, setOrg] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [buildingUnits, setBuildingUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!orgId) {
      navigate('/HausmeisterDashboard');
      return;
    }
    
    loadData();
  }, [orgId]);

  useEffect(() => {
    if (!selectedBuilding) {
      setBuildingUnits([]);
      return;
    }

    const loadUnits = async () => {
      try {
        const units = await getBuildingUnits(selectedBuilding.id);
        setBuildingUnits(units);
      } catch (err) {
        console.error(err);
      }
    };
    
    loadUnits();
  }, [selectedBuilding]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Get org info
      const orgs = await getUserOrgs();
      const currentOrg = orgs.find(o => o.id === orgId);
      setOrg(currentOrg);
      
      // Get buildings
      const buildingsData = await getOrgBuildings(orgId);
      setBuildings(buildingsData);
      
      if (buildingsData.length > 0) {
        setSelectedBuilding(buildingsData[0]);
      }
    } catch (err) {
      setError('Fehler beim Laden der Daten');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-6 text-center max-w-sm">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-3" />
          <p className="text-gray-900 font-medium">{error}</p>
          <button 
            onClick={() => navigate('/HausmeisterDashboard')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Zurück
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button 
            onClick={() => navigate('/HausmeisterDashboard')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="font-bold text-lg">Gebäude</h1>
            <p className="text-sm text-gray-500">{org?.name}</p>
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {buildings.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed">
            <Home className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Keine Gebäude</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Buildings List */}
            <div className="space-y-3">
              <h2 className="font-bold text-gray-900 px-2">Übersicht</h2>
              {buildings.map(building => (
                <div
                  key={building.id}
                  onClick={() => setSelectedBuilding(building)}
                  className={`
                    p-4 rounded-lg border-2 cursor-pointer
                    transition-all duration-200
                    ${selectedBuilding?.id === building.id 
                      ? 'border-blue-600 bg-blue-50' 
                      : 'border-gray-200 bg-white hover:border-gray-300'
                    }
                  `}
                >
                  <div className="flex items-start gap-3">
                    <Home className="w-5 h-5 text-gray-600 flex-shrink-0 mt-1" />
                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-900 truncate">{building.name}</h3>
                      <div className="flex items-center gap-2 text-xs text-gray-600 mt-1">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">
                          {building.street} {building.house_number}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{building.zip} {building.city}</p>
                      <div className="mt-2 pt-2 border-t border-gray-200">
                        <p className="text-xs font-semibold text-blue-600">
                          {building.unit_count || 0} Einheiten
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Units of Selected Building */}
            <div className="space-y-3">
              {selectedBuilding && (
                <>
                  <h2 className="font-bold text-gray-900 px-2">
                    {selectedBuilding.name} - Einheiten
                  </h2>
                  {buildingUnits.length === 0 ? (
                    <div className="p-4 bg-white rounded-lg border text-center text-gray-500 text-sm">
                      Keine Einheiten
                    </div>
                  ) : (
                    buildingUnits.map(unit => (
                      <div key={unit.id} className="p-4 bg-white rounded-lg border space-y-2">
                        <div className="flex items-start justify-between">
                          <h3 className="font-bold text-gray-900">{unit.name}</h3>
                          <span className="text-xs font-semibold px-2 py-1 rounded bg-gray-100">
                            {unit.occupancy_status === 'occupied' ? '👤 Bewohnt' : '🏚️ Leer'}
                          </span>
                        </div>
                        {unit.floor !== null && (
                          <p className="text-sm text-gray-600">
                            {unit.floor === 0 ? '📍 Erdgeschoss' : `📍 ${unit.floor}. Etage`}
                          </p>
                        )}
                        {unit.tenants && (
                          <div className="text-sm bg-gray-50 p-2 rounded mt-2">
                            <p className="font-medium text-gray-900">
                              {unit.tenants.first_name} {unit.tenants.last_name}
                            </p>
                            {unit.tenants.mobile && (
                              <a href={`tel:${unit.tenants.mobile}`} className="text-blue-600 hover:underline text-xs">
                                📱 {unit.tenants.mobile}
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}